// Shared listing shape and URL helpers (safe for client and server).

export type ListingImage = { storage_path: string; is_cover: boolean; alt_text: string | null; sort_order: number };

export type ListingSummary = {
  id: string;
  public_id: number;
  slug: string;
  title: string;
  trim: string | null;
  condition: "new" | "used";
  price_aed: number;
  year: number;
  mileage_km: number;
  body_type: string | null;
  fuel: string | null;
  transmission: string | null;
  regional_spec: string | null;
  is_featured: boolean;
  is_demo: boolean;
  dealer_id: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  published_at: string | null;
  make: { name: string; slug: string } | null;
  model: { name: string; slug: string } | null;
  location: { name: string; slug: string; parent: { name: string; slug: string } | null } | null;
  images: ListingImage[];
};

export const LISTING_SUMMARY_SELECT = `
  id, public_id, slug, title, trim, condition, price_aed, year, mileage_km, body_type, fuel, transmission,
  regional_spec, is_featured, is_demo, dealer_id, contact_phone, contact_whatsapp, published_at,
  make:vehicle_makes(name, slug),
  model:vehicle_models(name, slug),
  location:locations(name, slug, parent:parent_id(name, slug)),
  images:listing_images(storage_path, is_cover, alt_text, sort_order)
`;

/** Canonical vehicle detail URL, e.g. /used-cars/2022-toyota-land-cruiser-vxr-dubai-12345/ */
export function listingPath(l: Pick<ListingSummary, "condition" | "slug" | "public_id">) {
  return `/${l.condition === "new" ? "new" : "used"}-cars/${l.slug}-${l.public_id}/`;
}

/** Split "2022-toyota-land-cruiser-vxr-dubai-12345" into slug + public id. */
export function parseListingParam(param: string): { slug: string; publicId: number } | null {
  const m = /^(.*)-(\d{4,})$/.exec(param);
  if (!m) return null;
  return { slug: m[1], publicId: Number(m[2]) };
}

export function coverImage(l: Pick<ListingSummary, "images">) {
  const imgs = [...(l.images ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  return imgs.find((i) => i.is_cover) ?? imgs[0] ?? null;
}

export function publicImageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-photos/${path}`;
}

/** "Dubai Marina, Dubai" or "Dubai" */
export function locationLabel(l: Pick<ListingSummary, "location">) {
  if (!l.location) return null;
  const parent = Array.isArray(l.location.parent) ? l.location.parent[0] : l.location.parent;
  return parent?.name ? `${l.location.name}, ${parent.name}` : l.location.name;
}

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;
}
