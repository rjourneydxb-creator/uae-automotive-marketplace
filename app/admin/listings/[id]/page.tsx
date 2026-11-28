import Link from "next/link";
import { notFound } from "next/navigation";
import { staffDb } from "@/lib/data/admin";
import { listingPath, locationLabel, publicImageUrl } from "@/lib/listings";
import { formatAed } from "@/lib/utils";
import { Gallery } from "@/components/listings/gallery";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ModerationButtons } from "@/components/admin/moderation-buttons";
import type { ListingStatus } from "@/lib/listing-status";

export const metadata = { title: "Review listing" };

export default async function AdminListing({ params }: PageProps<"/admin/listings/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await staffDb();
  const { data: l } = await db
    .from("listings")
    .select(`*, make:vehicle_makes(name), model:vehicle_models(name), location:locations(name, slug, parent:parent_id(name, slug)),
      images:listing_images(storage_path, is_cover, sort_order), features:listing_features(feature:vehicle_features(name)),
      seller:profiles!listings_seller_id_fkey(id, full_name, phone, status, created_at), reports:listing_reports(id, reason, details, status, created_at)`)
    .eq("id", id)
    .maybeSingle();
  if (!l) notFound();
  type Img = { storage_path: string; is_cover: boolean; sort_order: number };
  const images = ([...l.images] as Img[]).sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order).map((i, n) => ({ src: publicImageUrl(i.storage_path), alt: `Photo ${n + 1}` }));
  const { count: sellerListings } = await db.from("listings").select("id", { count: "exact", head: true }).eq("seller_id", l.seller_id);
  const fields: [string, unknown][] = [
    ["Make / model", `${l.make?.name} ${l.model?.name}`], ["Trim", l.trim], ["Year", l.year], ["Condition", l.condition], ["Mileage", `${l.mileage_km} km`],
    ["Body", l.body_type], ["Fuel", l.fuel], ["Transmission", l.transmission], ["Spec", l.regional_spec], ["Colour", l.exterior_colour],
    ["Location", locationLabel(l)], ["Contact name", l.contact_name], ["Phone", l.contact_phone], ["WhatsApp", l.contact_whatsapp],
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/listings/" className="text-sm text-primary hover:underline">← Back to queue</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <StatusBadge status={l.status as ListingStatus} />
          <h1 className="mt-1 text-2xl font-semibold">{l.title}</h1>
          <p className="text-xl font-bold text-primary">{formatAed(l.price_aed)}</p>
        </div>
        {l.status === "published" && <Link href={listingPath(l)} className="text-sm text-primary hover:underline">View public page</Link>}
      </div>
      <ModerationButtons id={l.id} status={l.status} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <Gallery images={images} title={l.title} />
          {l.description && <p className="whitespace-pre-line text-sm">{l.description}</p>}
          {l.features?.length > 0 && <p className="text-sm text-muted-foreground">Features: {(l.features as { feature: { name: string } | null }[]).map((f) => f.feature?.name).filter(Boolean).join(", ")}</p>}
        </div>
        <aside className="space-y-4">
          <dl className="space-y-2 rounded-lg border p-4 text-sm">
            {fields.filter(([, v]) => v !== null && v !== undefined && v !== "").map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{String(v)}</dd></div>)}
          </dl>
          <div className="rounded-lg border p-4 text-sm">
            <p className="font-semibold">Seller</p>
            <p>{l.seller?.full_name ?? "Unnamed"} {l.seller?.status !== "active" && <span className="text-destructive">({l.seller?.status})</span>}</p>
            <p className="text-muted-foreground">Joined {l.seller?.created_at ? new Date(l.seller.created_at).toLocaleDateString("en-GB") : "?"} · {sellerListings ?? 0} listings</p>
          </div>
          {l.reports?.length > 0 && (
            <div className="rounded-lg border border-red-200 p-4 text-sm">
              <p className="font-semibold text-red-900">Reports ({l.reports.length})</p>
              <ul className="mt-2 space-y-1">{(l.reports as { id: string; reason: string; details: string | null; status: string }[]).map((r) => <li key={r.id}>{r.reason} ({r.status}){r.details ? `: ${r.details}` : ""}</li>)}</ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
