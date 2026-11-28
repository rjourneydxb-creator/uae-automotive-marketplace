import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getMyListings } from "@/lib/data/my-listings";
import { coverImage, publicImageUrl } from "@/lib/listings";
import { formatAed } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ListingActions } from "@/components/dashboard/listing-actions";
import { CarPlaceholder } from "@/components/listings/car-placeholder";

export const metadata = { title: "My listings" };

const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null);

export default async function MyListingsPage() {
  const user = await requireUser("/dashboard/listings/");
  const listings = await getMyListings(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">My listings</h1>
        <Button asChild><Link href="/dashboard/listings/new/"><Plus className="size-4" aria-hidden />Sell a car</Link></Button>
      </div>
      {listings.length === 0 ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">You haven&apos;t listed a car yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">It takes about five minutes and it&apos;s free.</p>
          <Button asChild className="mt-4"><Link href="/dashboard/listings/new/">List your car</Link></Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {listings.map((l) => {
            const cover = coverImage(l);
            return (
              <li key={l.id} className="flex flex-col gap-4 rounded-lg border p-3 sm:flex-row">
                <Link href={`/dashboard/listings/${l.id}/`} className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden rounded-md bg-muted sm:w-40">
                  {cover ? <Image src={publicImageUrl(cover.storage_path)} alt="" fill sizes="160px" className="object-cover" /> : <CarPlaceholder label="No photo yet" />}
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={l.status} />
                    {l.status === "published" && l.expires_at && <span className="text-xs text-muted-foreground">Expires {fmtDate(l.expires_at)}</span>}
                  </div>
                  <Link href={`/dashboard/listings/${l.id}/`} className="block font-semibold hover:underline">{l.title}</Link>
                  <p className="text-sm text-muted-foreground">{formatAed(l.price_aed)} · {l.mileage_km.toLocaleString("en-AE")} km · {l.images.length} photos</p>
                  {l.status === "rejected" && l.rejection_reason && <p className="text-sm text-red-800">Moderator note: {l.rejection_reason}</p>}
                  <div className="pt-1"><ListingActions id={l.id} status={l.status} everPublished={Boolean(l.published_at)} /></div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
