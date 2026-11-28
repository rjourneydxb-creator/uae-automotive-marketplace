import Image from "next/image";
import Link from "next/link";
import { staffDb } from "@/lib/data/admin";
import { coverImage, locationLabel, publicImageUrl, type ListingSummary } from "@/lib/listings";
import { formatAed, cn } from "@/lib/utils";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ModerationButtons } from "@/components/admin/moderation-buttons";
import { CarPlaceholder } from "@/components/listings/car-placeholder";
import { LISTING_SUMMARY_SELECT } from "@/lib/listings";
import type { ListingStatus } from "@/lib/listing-status";

export const metadata = { title: "Listings" };

const TABS: { status: ListingStatus; label: string }[] = [
  { status: "pending_review", label: "Waiting for review" },
  { status: "published", label: "Live" },
  { status: "rejected", label: "Rejected" },
  { status: "expired", label: "Expired" },
];

export default async function AdminListings({ searchParams }: PageProps<"/admin/listings">) {
  const sp = await searchParams;
  const status = (TABS.find((t) => t.status === sp.status)?.status ?? "pending_review") as ListingStatus;
  const db = await staffDb();
  const { data } = await db
    .from("listings")
    .select(`${LISTING_SUMMARY_SELECT}, status, submitted_at, rejection_reason, seller:profiles!listings_seller_id_fkey(full_name)`)
    .eq("status", status)
    .order(status === "pending_review" ? "submitted_at" : "updated_at", { ascending: status === "pending_review" })
    .limit(100);
  const listings = (data ?? []) as unknown as (ListingSummary & { status: ListingStatus; submitted_at: string | null; rejection_reason: string | null; seller: { full_name: string | null } | null })[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Listings</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Status">
        {TABS.map((t) => (
          <Link key={t.status} href={`/admin/listings/?status=${t.status}`} className={cn("rounded-full border px-3 py-1 text-sm", t.status === status ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{t.label}</Link>
        ))}
      </nav>
      {listings.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => {
            const cover = coverImage(l);
            return (
              <li key={l.id} className="flex flex-col gap-4 rounded-lg border p-3 sm:flex-row">
                <Link href={`/admin/listings/${l.id}/`} className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-muted sm:w-44">
                  {cover ? <Image src={publicImageUrl(cover.storage_path)} alt="" fill sizes="176px" className="object-cover" /> : <CarPlaceholder label="No photo" />}
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={l.status} />{l.is_demo && <span className="text-xs text-muted-foreground">Demo</span>}</div>
                  <Link href={`/admin/listings/${l.id}/`} className="block font-semibold hover:underline">{l.title}</Link>
                  <p className="text-sm text-muted-foreground">
                    {formatAed(l.price_aed)} · {l.mileage_km.toLocaleString("en-AE")} km · {locationLabel(l) ?? "No location"} · {l.images.length} photos · {l.dealer_id ? "Dealer" : "Private"} · {l.seller?.full_name ?? "Unnamed seller"}
                  </p>
                  {l.submitted_at && <p className="text-xs text-muted-foreground">Submitted {new Date(l.submitted_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}</p>}
                  {l.rejection_reason && <p className="text-sm text-red-800">Reason: {l.rejection_reason}</p>}
                  <div className="pt-1"><ModerationButtons id={l.id} status={l.status} /></div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
