import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getEditableListing } from "@/lib/data/my-listings";
import { getListingFormOptions } from "@/lib/data/form-options";
import { ListingForm } from "@/components/sell/listing-form";

export const metadata = { title: "Edit listing" };

const FORM_KEYS = [
  "make_id", "model_id", "trim", "year", "condition", "mileage_km", "body_type", "fuel", "transmission", "regional_spec",
  "exterior_colour", "interior_colour", "doors", "seats", "cylinders", "engine_litres", "horsepower", "warranty",
  "service_history", "accident_free", "price_aed", "price_negotiable", "description", "location_id", "contact_name",
  "contact_phone", "contact_whatsapp",
] as const;

export default async function EditListingPage({ params }: PageProps<"/dashboard/listings/[id]/edit">) {
  const { id } = await params;
  await requireUser(`/dashboard/listings/${id}/edit/`);
  const [listing, options] = await Promise.all([getEditableListing(id), getListingFormOptions()]);
  if (!listing) notFound();
  const initial = Object.fromEntries(FORM_KEYS.map((k) => [k, listing[k] as string | number | boolean | null]));
  const live = listing.status === "published" || listing.status === "paused";

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Edit {listing.title}</h1>
        {live && <p className="text-sm text-muted-foreground">Price and detail changes go live straight away. Changing the make, model or year sends the listing back for review.</p>}
      </div>
      <ListingForm initial={{ ...initial, id: listing.id, features: listing.features.map((f) => f.feature_id) }} {...options} />
    </div>
  );
}
