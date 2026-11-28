import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";
import { hideDemoListings } from "@/lib/flags";
import { LISTING_SUMMARY_SELECT, type ListingSummary } from "@/lib/listings";

export type Dealer = {
  id: string;
  owner_id: string;
  business_name: string;
  slug: string;
  description: string | null;
  trade_licence_no: string | null;
  trade_licence_expiry: string | null;
  licence_doc_path: string | null;
  logo_path: string | null;
  address: string | null;
  location_id: number | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  verification_status: "unverified" | "submitted" | "in_review" | "verified" | "rejected";
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
};

export type DealerRole = "owner" | "manager" | "sales";

/** The dealer the signed-in user belongs to (claims pending invites first). */
export const getMyDealer = cache(async () => {
  const supabase = await createClient();
  await supabase.rpc("claim_dealer_invites");
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return null;
  const { data } = await supabase
    .from("dealer_members")
    .select("staff_role, dealer:dealers(*)")
    .eq("user_id", uid)
    .eq("status", "active")
    .order("created_at")
    .limit(1)
    .maybeSingle();
  if (!data?.dealer) return null;
  return { dealer: data.dealer as unknown as Dealer, role: data.staff_role as DealerRole };
});

export function dealerLogoUrl(path: string | null) {
  return path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${path}` : null;
}

export type PublicDealer = Pick<Dealer, "id" | "business_name" | "slug" | "description" | "logo_path" | "address" | "phone" | "whatsapp" | "email" | "website" | "location_id"> & {
  location: { name: string; slug: string; parent: { name: string; slug: string } | null } | null;
};

const PUBLIC_DEALER_SELECT = "id, business_name, slug, description, logo_path, address, phone, whatsapp, email, website, location_id, location:locations(name, slug, parent:parent_id(name, slug))";

export const getVerifiedDealers = unstable_cache(
  async (): Promise<PublicDealer[]> => {
    if (!hasSupabaseEnv()) return [];
    const { data, error } = await createPublicClient().from("dealers").select(PUBLIC_DEALER_SELECT).eq("verification_status", "verified").order("business_name");
    if (error) throw error;
    return (data ?? []) as unknown as PublicDealer[];
  },
  ["verified-dealers"],
  { revalidate: 600, tags: ["dealers"] },
);

export async function getDealerBySlug(slug: string) {
  if (!hasSupabaseEnv() || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const { data } = await createPublicClient().from("dealers").select(PUBLIC_DEALER_SELECT).eq("slug", slug).eq("verification_status", "verified").maybeSingle();
  return data as unknown as PublicDealer | null;
}

export async function getDealerInventory(dealerId: string, limit = 60) {
  let q = createPublicClient().from("listings").select(LISTING_SUMMARY_SELECT).eq("dealer_id", dealerId).eq("status", "published").order("published_at", { ascending: false }).limit(limit);
  if (hideDemoListings) q = q.eq("is_demo", false);
  const { data } = await q;
  return (data ?? []) as unknown as ListingSummary[];
}
