import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { hideDemoListings } from "@/lib/flags";
import { LISTING_SUMMARY_SELECT, type ListingSummary } from "@/lib/listings";

export type ListingDetail = ListingSummary & {
  make_id: number;
  model_id: number;
  price_negotiable: boolean;
  exterior_colour: string | null;
  interior_colour: string | null;
  doors: number | null;
  seats: number | null;
  cylinders: number | null;
  engine_litres: number | null;
  horsepower: number | null;
  warranty: boolean | null;
  service_history: boolean | null;
  accident_free: boolean | null;
  description: string | null;
  contact_name: string | null;
  verification_status: string;
  features: { feature: { name: string; category: string } | null }[];
  dealer: { business_name: string; slug: string; verification_status: string; phone: string | null; whatsapp: string | null } | null;
};

const DETAIL_SELECT = `${LISTING_SUMMARY_SELECT},
  make_id, model_id, price_negotiable, exterior_colour, interior_colour, doors, seats, cylinders, engine_litres,
  horsepower, warranty, service_history, accident_free, description, contact_name, verification_status,
  features:listing_features(feature:vehicle_features(name, category)),
  dealer:dealers(business_name, slug, verification_status, phone, whatsapp)`;

/** Load one published listing by its public id. Cached per request so metadata and page share one query. */
export const getListingByPublicId = cache(async (publicId: number): Promise<ListingDetail | null> => {
  let q = createPublicClient().from("listings").select(DETAIL_SELECT).eq("public_id", publicId).eq("status", "published");
  if (hideDemoListings) q = q.eq("is_demo", false);
  const { data, error } = await q.maybeSingle();
  if (error) throw error;
  return data as unknown as ListingDetail | null;
});
