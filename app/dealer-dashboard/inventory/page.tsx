import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getMyDealer } from "@/lib/data/dealers";
import { createClient } from "@/lib/supabase/server";
import { coverImage, LISTING_SUMMARY_SELECT, publicImageUrl } from "@/lib/listings";
import type { MyListing } from "@/lib/data/my-listings";
import { formatAed, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ListingActions } from "@/components/dashboard/listing-actions";
import { CarPlaceholder } from "@/components/listings/car-placeholder";
import { STATUS_LABELS, type ListingStatus } from "@/lib/listing-status";

export const metadata = { title: "Inventory" };

const FILTERS: (ListingStatus | "all")[] = ["all", "published", "pending_review", "draft", "rejected", "paused", "expired", "sold"];

export default async function InventoryPage({ searchParams }: PageProps<"/dealer-dashboard/inventory">) {
  const mine = (await getMyDealer())!;
  const sp = await searchParams;
  const filter = FILTERS.includes(sp.status as ListingStatus) ? (sp.status as ListingStatus | "all") : "all";
  const supabase = await createClient();
  let q = supabase.from("listings").select(`${LISTING_SUMMARY_SELECT}, status, rejection_reason, expires_at, view_count, updated_at`).eq("dealer_id", mine.dealer.id).neq("status", "archived").order("updated_at", { ascending: false }).limit(300);
  if (filter !== "all") q = q.eq("status", filter);
  const { data } = await q;
  const listings = (data ?? []) as unknown as MyListing[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Inventory</h1>
        <Button asChild><Link href={`/dashboard/listings/new/?dealer=${mine.dealer.id}`}><Plus className="size-4" aria-hidden />Add a car</Link></Button>
      </div>
      <nav className="flex flex-wrap gap-2" aria-label="Filter by status">
        {FILTERS.map((f) => <Link key={f} href={f === "all" ? "/dealer-dashboard/inventory/" : `/dealer-dashboard/inventory/?status=${f}`} className={cn("rounded-full border px-3 py-1 text-sm", f === filter ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{f === "all" ? "All" : STATUS_LABELS[f]}</Link>)}
      </nav>
      {listings.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No cars here yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left"><tr><th className="p-3">Car</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3 text-right">Views</th><th className="p-3">Actions</th></tr></thead>
            <tbody className="divide-y">
              {listings.map((l) => {
                const cover = coverImage(l);
                return (
                  <tr key={l.id} className="align-top">
                    <td className="p-3">
                      <Link href={`/dashboard/listings/${l.id}/`} className="flex items-center gap-3 hover:underline">
                        <span className="relative block h-12 w-16 shrink-0 overflow-hidden rounded bg-muted">{cover ? <Image src={publicImageUrl(cover.storage_path)} alt="" fill sizes="64px" className="object-cover" /> : <CarPlaceholder label="" />}</span>
                        <span>{l.title}</span>
                      </Link>
                      {l.status === "rejected" && l.rejection_reason && <p className="mt-1 text-xs text-red-800">{l.rejection_reason}</p>}
                    </td>
                    <td className="whitespace-nowrap p-3">{formatAed(l.price_aed)}</td>
                    <td className="p-3"><StatusBadge status={l.status} /></td>
                    <td className="p-3 text-right">{l.view_count}</td>
                    <td className="p-3"><ListingActions id={l.id} status={l.status} everPublished={Boolean(l.published_at)} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
