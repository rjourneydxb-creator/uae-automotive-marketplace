import "server-only";
import { createClient } from "@/lib/supabase/server";
import { LISTING_SUMMARY_SELECT, type ListingSummary } from "@/lib/listings";
import type { ListingStatus } from "@/lib/listing-status";

export type MyListing = ListingSummary & {
  status: ListingStatus;
  rejection_reason: string | null;
  expires_at: string | null;
  submitted_at: string | null;
  view_count: number;
  updated_at: string;
};

const MY_SELECT = `${LISTING_SUMMARY_SELECT}, status, rejection_reason, expires_at, submitted_at, view_count, updated_at`;

export async function getMyListings(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(MY_SELECT)
    .eq("seller_id", userId)
    .neq("status", "archived")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as MyListing[];
}

/** One listing the signed-in user can edit (RLS returns nothing otherwise). */
export async function getEditableListing(id: string) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(`*, make:vehicle_makes(name, slug), model:vehicle_models(name, slug), location:locations(name, slug, parent:parent_id(name, slug)),
      images:listing_images(id, storage_path, is_cover, sort_order, alt_text), features:listing_features(feature_id)`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as (Record<string, unknown> & MyListing & {
    make_id: number; model_id: number; location_id: number | null; published_at: string | null; seller_id: string;
    images: { id: string; storage_path: string; is_cover: boolean; sort_order: number; alt_text: string | null }[];
    features: { feature_id: number }[];
  }) | null;
}
