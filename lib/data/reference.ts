import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";

export type Make = { id: number; name: string; slug: string; is_luxury: boolean; is_popular: boolean };
export type Model = { id: number; make_id: number; name: string; slug: string; body_type: string | null; is_popular: boolean };
export type Location = { id: number; parent_id: number | null; type: string; name: string; slug: string };
export type Feature = { id: number; name: string; category: string; slug: string };

const HOUR = 3600;

export const getMakes = unstable_cache(
  async (): Promise<Make[]> => {
    if (!hasSupabaseEnv()) return []; // e.g. CI builds without credentials
    const { data, error } = await createPublicClient()
      .from("vehicle_makes")
      .select("id, name, slug, is_luxury, is_popular")
      .order("name");
    if (error) throw error;
    return data;
  },
  ["ref-makes"],
  { revalidate: HOUR, tags: ["reference"] },
);

export const getModels = unstable_cache(
  async (): Promise<Model[]> => {
    if (!hasSupabaseEnv()) return []; // e.g. CI builds without credentials
    const { data, error } = await createPublicClient()
      .from("vehicle_models")
      .select("id, make_id, name, slug, body_type, is_popular")
      .order("name");
    if (error) throw error;
    return data;
  },
  ["ref-models"],
  { revalidate: HOUR, tags: ["reference"] },
);

export const getLocations = unstable_cache(
  async (): Promise<Location[]> => {
    if (!hasSupabaseEnv()) return []; // e.g. CI builds without credentials
    const { data, error } = await createPublicClient()
      .from("locations")
      .select("id, parent_id, type, name, slug")
      .order("sort_order");
    if (error) throw error;
    return data;
  },
  ["ref-locations"],
  { revalidate: HOUR, tags: ["reference"] },
);

export const getFeatures = unstable_cache(
  async (): Promise<Feature[]> => {
    if (!hasSupabaseEnv()) return []; // e.g. CI builds without credentials
    const { data, error } = await createPublicClient()
      .from("vehicle_features")
      .select("id, name, category, slug")
      .order("sort_order");
    if (error) throw error;
    return data;
  },
  ["ref-features"],
  { revalidate: HOUR, tags: ["reference"] },
);

export const getSynonyms = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const { data, error } = await createPublicClient().from("search_synonyms").select("term, canonical");
    if (error) throw error;
    return Object.fromEntries(data.map((s) => [s.term, s.canonical]));
  },
  ["ref-synonyms"],
  { revalidate: HOUR, tags: ["reference"] },
);

export async function getEmirates() {
  return (await getLocations()).filter((l) => l.parent_id === null);
}
