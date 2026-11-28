import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getEditableListing } from "@/lib/data/my-listings";
import { listingPath, locationLabel, publicImageUrl } from "@/lib/listings";
import { BODY_TYPES, FUEL_TYPES, REGIONAL_SPECS, TRANSMISSIONS } from "@/lib/search/filters";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ListingActions } from "@/components/dashboard/listing-actions";
import { SellSteps } from "@/components/sell/sell-steps";

export const metadata = { title: "Review listing" };

const STATUS_HELP: Record<string, string> = {
  draft: "Check everything below, then submit. Our team usually reviews listings within a few hours.",
  pending_review: "Our team is reviewing your listing. You'll see it go live here once it's approved.",
  rejected: "A moderator asked for changes. Edit the listing, then submit it again.",
  published: "Your listing is live.",
  paused: "Your listing is hidden from buyers until you make it live again.",
  expired: "Your listing expired. Renew it to send it for a quick review and put it back online.",
  sold: "Marked as sold. Congratulations!",
};

export default async function ReviewListingPage({ params }: PageProps<"/dashboard/listings/[id]">) {
  const { id } = await params;
  await requireUser(`/dashboard/listings/${id}/`);
  const l = await getEditableListing(id);
  if (!l) notFound();
  const images = [...l.images].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
  const editable = !["pending_review", "sold", "archived"].includes(l.status);
  const specs = [
    ["Year", l.year], ["Mileage", `${l.mileage_km.toLocaleString("en-AE")} km`], ["Condition", l.condition === "new" ? "New" : "Used"],
    ["Body", l.body_type ? BODY_TYPES[l.body_type as keyof typeof BODY_TYPES] : null], ["Fuel", l.fuel ? FUEL_TYPES[l.fuel as keyof typeof FUEL_TYPES] : null],
    ["Transmission", l.transmission ? TRANSMISSIONS[l.transmission as keyof typeof TRANSMISSIONS] : null],
    ["Spec", l.regional_spec ? REGIONAL_SPECS[l.regional_spec as keyof typeof REGIONAL_SPECS] : null], ["Location", locationLabel(l)],
    ["Phone", l.contact_phone], ["WhatsApp", l.contact_whatsapp],
  ].filter(([, v]) => v !== null && v !== undefined && v !== "");

  return (
    <div className="max-w-4xl space-y-6">
      {(l.status === "draft" || l.status === "rejected") && <SellSteps current={4} />}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <StatusBadge status={l.status} />
          <h1 className="mt-1 text-2xl font-semibold">{l.title}</h1>
          <p className="text-xl font-bold text-primary">{formatAed(l.price_aed)}{l.price_negotiable ? <span className="ms-2 text-sm font-normal text-muted-foreground">negotiable</span> : null}</p>
        </div>
        {l.status === "published" && <Button asChild variant="outline"><Link href={listingPath(l)}>View live listing</Link></Button>}
      </div>

      <p className="rounded-md bg-muted p-3 text-sm">{STATUS_HELP[l.status] ?? ""}</p>
      {l.status === "rejected" && l.rejection_reason && <p className="rounded-md bg-red-50 p-3 text-sm text-red-900"><strong>Moderator note:</strong> {l.rejection_reason}</p>}

      <ListingActions id={l.id} status={l.status} everPublished={Boolean(l.published_at)} size="default" />

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Photos ({images.length})</h2>
          {editable && <Link href={`/dashboard/listings/${l.id}/photos/`} className="text-sm text-primary hover:underline">Manage photos</Link>}
        </div>
        {images.length ? (
          <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {images.map((img) => (
              <li key={img.id} className="relative aspect-[4/3] overflow-hidden rounded-md bg-muted">
                <Image src={publicImageUrl(img.storage_path)} alt="" fill sizes="160px" className="object-cover" />
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-destructive">No photos yet. Add at least one before submitting.</p>}
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Details</h2>
          {editable && <Link href={`/dashboard/listings/${l.id}/edit/`} className="text-sm text-primary hover:underline">Edit details</Link>}
        </div>
        <dl className="grid grid-cols-2 gap-3 rounded-lg border p-4 sm:grid-cols-3">
          {specs.map(([k, v]) => <div key={String(k)}><dt className="text-xs text-muted-foreground">{String(k)}</dt><dd className="font-medium">{String(v)}</dd></div>)}
        </dl>
        {typeof l.description === "string" && l.description && <p className="whitespace-pre-line text-sm text-muted-foreground">{l.description}</p>}
      </section>
    </div>
  );
}
