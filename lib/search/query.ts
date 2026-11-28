import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";
import { getEmirates, getLocations, getMakes, getModels, getSynonyms } from "@/lib/data/reference";
import { hideDemoListings } from "@/lib/flags";
import { LISTING_SUMMARY_SELECT, type ListingSummary } from "@/lib/listings";
import { expandSynonyms, type SearchFilters } from "./filters";

export const PAGE_SIZE = 24;

export type SearchResult = { listings: ListingSummary[]; total: number; page: number; pageCount: number };

/** Search published listings. All filters run in Postgres; RLS limits results to published cars. */
export async function searchListings(filters: SearchFilters): Promise<SearchResult> {
  const supabase = createPublicClient();
  const page = filters.page ?? 1;
  if (!hasSupabaseEnv()) return empty(page);

  let query = supabase
    .from("listings")
    .select(LISTING_SUMMARY_SELECT, { count: "exact" })
    .eq("status", "published");

  if (hideDemoListings) query = query.eq("is_demo", false);

  if (filters.make) {
    const make = (await getMakes()).find((m) => m.slug === filters.make);
    if (!make) return empty(page);
    query = query.eq("make_id", make.id);
    if (filters.model) {
      const model = (await getModels()).find((m) => m.make_id === make.id && m.slug === filters.model);
      if (!model) return empty(page);
      query = query.eq("model_id", model.id);
    }
  }
  if (filters.luxury) {
    const ids = (await getMakes()).filter((m) => m.is_luxury).map((m) => m.id);
    query = query.in("make_id", ids);
  }
  if (filters.emirate) {
    const emirate = (await getEmirates()).find((e) => e.slug === filters.emirate);
    if (!emirate) return empty(page);
    const ids = (await getLocations()).filter((l) => l.id === emirate.id || l.parent_id === emirate.id).map((l) => l.id);
    query = query.in("location_id", ids);
  }
  if (filters.condition) query = query.eq("condition", filters.condition);
  if (filters.body) query = query.eq("body_type", filters.body);
  if (filters.fuel) query = query.eq("fuel", filters.fuel);
  if (filters.transmission) query = query.eq("transmission", filters.transmission);
  if (filters.spec) query = query.eq("regional_spec", filters.spec);
  if (filters.seller === "dealer") query = query.not("dealer_id", "is", null);
  if (filters.seller === "private") query = query.is("dealer_id", null);
  if (filters.price_min) query = query.gte("price_aed", filters.price_min);
  if (filters.price_max) query = query.lte("price_aed", filters.price_max);
  if (filters.year_min) query = query.gte("year", filters.year_min);
  if (filters.year_max) query = query.lte("year", filters.year_max);
  if (filters.km_max !== undefined) query = query.lte("mileage_km", filters.km_max);
  if (filters.q) {
    const text = expandSynonyms(filters.q, await getSynonyms());
    if (text) query = query.textSearch("search_vector", text, { type: "websearch", config: "simple" });
  }

  switch (filters.sort) {
    case "price_asc": query = query.order("price_aed", { ascending: true }); break;
    case "price_desc": query = query.order("price_aed", { ascending: false }); break;
    case "year_desc": query = query.order("year", { ascending: false }); break;
    case "km_asc": query = query.order("mileage_km", { ascending: true }); break;
    default: query = query.order("is_featured", { ascending: false }).order("published_at", { ascending: false });
  }
  query = query.order("public_id", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const { data, count, error } = await query;
  if (error) {
    // Asking for a page past the end returns a range error: treat it as empty.
    if (error.code === "PGRST103") return empty(page);
    throw error;
  }
  const total = count ?? 0;
  return { listings: (data ?? []) as unknown as ListingSummary[], total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

function empty(page: number): SearchResult {
  return { listings: [], total: 0, page, pageCount: 1 };
}

export async function getFeaturedListings(limit = 8) {
  if (!hasSupabaseEnv()) return [];
  let q = createPublicClient()
    .from("listings")
    .select(LISTING_SUMMARY_SELECT)
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  if (hideDemoListings) q = q.eq("is_demo", false);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as ListingSummary[];
}

export async function getSimilarListings(l: { id: string; make_id: number; model_id: number; price_aed: number }, limit = 4) {
  let q = createPublicClient()
    .from("listings")
    .select(LISTING_SUMMARY_SELECT)
    .eq("status", "published")
    .neq("id", l.id)
    .or(`model_id.eq.${l.model_id},and(price_aed.gte.${Math.round(l.price_aed * 0.7)},price_aed.lte.${Math.round(l.price_aed * 1.3)})`)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (hideDemoListings) q = q.eq("is_demo", false);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as ListingSummary[];
}

/** Per-request memo so generateMetadata and the page share one query. Key is JSON of the filters. */
export const searchListingsCached = cache((key: string) => searchListings(JSON.parse(key) as SearchFilters));
