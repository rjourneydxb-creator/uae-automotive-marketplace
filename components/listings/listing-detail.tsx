import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BadgeCheck, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { ListingCard } from "@/components/listings/listing-card";
import { Gallery } from "@/components/listings/gallery";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { ReportForm } from "@/components/forms/report-form";
import { SaveButton } from "@/components/listings/save-button";
import { ViewBeacon } from "@/components/listings/view-beacon";
import { Button } from "@/components/ui/button";
import { getListingByPublicId, type ListingDetail } from "@/lib/data/listing";
import { getSimilarListings } from "@/lib/search/query";
import { listingPath, locationLabel, parseListingParam, publicImageUrl, whatsappLink } from "@/lib/listings";
import { BODY_TYPES, FUEL_TYPES, REGIONAL_SPECS, TRANSMISSIONS } from "@/lib/search/filters";
import { site } from "@/lib/site";
import { formatAed } from "@/lib/utils";

const label = (map: Record<string, string>, v: string | null) => (v ? map[v] ?? v : null);
const yesNo = (v: boolean | null) => (v === null ? null : v ? "Yes" : "No");

async function load(condition: "new" | "used", param: string) {
  const parsed = parseListingParam(param);
  if (!parsed) notFound();
  const listing = await getListingByPublicId(parsed.publicId);
  if (!listing) notFound();
  return { listing, canonical: listingPath(listing), stale: listing.condition !== condition || listing.slug !== parsed.slug };
}

function carName(l: ListingDetail) {
  return [l.year, l.make?.name, l.model?.name, l.trim].filter(Boolean).join(" ");
}

export async function listingMetadata(condition: "new" | "used", param: string): Promise<Metadata> {
  const { listing, canonical } = await load(condition, param);
  const where = locationLabel(listing);
  const title = `${carName(listing)} for sale${where ? ` in ${where}` : ""} | ${formatAed(listing.price_aed)}`;
  const description = `${listing.condition === "new" ? "New" : "Used"} ${carName(listing)}, ${listing.mileage_km.toLocaleString("en-AE")} km${
    listing.regional_spec ? `, ${label(REGIONAL_SPECS, listing.regional_spec)} spec` : ""}, ${formatAed(listing.price_aed)}${where ? `, ${where}` : ""}. Contact the seller on ${site.name}.`;
  const images = sortedImages(listing).slice(0, 1).map((i) => publicImageUrl(i.storage_path));
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    // Demo cars are for previewing the site only.
    robots: listing.is_demo ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url: canonical, type: "website", siteName: site.name, images },
  };
}

function sortedImages(l: ListingDetail) {
  return [...(l.images ?? [])].sort((a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order);
}

export async function ListingDetailPage({ condition, param }: { condition: "new" | "used"; param: string }) {
  const { listing: l, canonical, stale } = await load(condition, param);
  if (stale) permanentRedirect(canonical);

  const similar = await getSimilarListings(l);
  const name = carName(l);
  const where = locationLabel(l);
  const images = sortedImages(l).map((i, n) => ({ src: publicImageUrl(i.storage_path), alt: i.alt_text ?? `${name} photo ${n + 1}` }));
  const phone = l.dealer?.phone ?? l.contact_phone;
  const whatsapp = l.dealer?.whatsapp ?? l.contact_whatsapp;
  const sellerName = l.dealer?.business_name ?? l.contact_name ?? "Private seller";
  const listPage = l.condition === "new" ? { name: "New cars", href: "/new-cars-for-sale/" } : { name: "Used cars", href: "/used-cars-for-sale/" };
  const makeHref = `/cars-for-sale/${l.make?.slug ?? ""}/`;

  const specs: [string, string | number | null][] = [
    ["Year", l.year],
    ["Mileage", `${l.mileage_km.toLocaleString("en-AE")} km`],
    ["Condition", l.condition === "new" ? "New" : "Used"],
    ["Body type", label(BODY_TYPES, l.body_type)],
    ["Fuel", label(FUEL_TYPES, l.fuel)],
    ["Transmission", label(TRANSMISSIONS, l.transmission)],
    ["Regional spec", label(REGIONAL_SPECS, l.regional_spec)],
    ["Engine", l.engine_litres ? `${l.engine_litres} L` : null],
    ["Cylinders", l.cylinders],
    ["Horsepower", l.horsepower ? `${l.horsepower} hp` : null],
    ["Exterior colour", l.exterior_colour],
    ["Interior colour", l.interior_colour],
    ["Doors", l.doors],
    ["Seats", l.seats],
    ["Warranty", yesNo(l.warranty)],
    ["Service history", yesNo(l.service_history)],
    ["Accident free", yesNo(l.accident_free)],
  ];
  const features = l.features.map((f) => f.feature?.name).filter((n): n is string => Boolean(n)).sort();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={[listPage, ...(l.make ? [{ name: l.make.name, href: makeHref }] : []), ...(l.make && l.model ? [{ name: l.model.name, href: `${makeHref}${l.model.slug}/` }] : []), { name: name, href: canonical }]} />

      {l.is_demo && (
        <p role="note" className="mt-4 rounded-md border border-accent/40 bg-accent/10 px-4 py-2 text-sm">
          This is a demo listing that shows how the site works. It is not a real car for sale.
        </p>
      )}

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-8">
          <Gallery images={images} title={name} />

          <section aria-labelledby="specs-heading">
            <h2 id="specs-heading" className="text-xl font-semibold">Specifications</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 rounded-lg border p-4 sm:grid-cols-3">
              {specs.filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {features.length > 0 && (
            <section aria-labelledby="features-heading">
              <h2 id="features-heading" className="text-xl font-semibold">Features</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                {features.map((f) => <li key={f} className="flex items-center gap-2"><BadgeCheck className="size-4 text-primary" aria-hidden />{f}</li>)}
              </ul>
            </section>
          )}

          {l.description && (
            <section aria-labelledby="desc-heading">
              <h2 id="desc-heading" className="text-xl font-semibold">Seller&apos;s description</h2>
              <p className="mt-3 whitespace-pre-line text-muted-foreground">{l.description}</p>
            </section>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-lg border p-5">
            <h1 className="text-2xl font-bold leading-tight">{name}</h1>
            <p className="mt-2 text-3xl font-bold text-primary">{formatAed(l.price_aed)}</p>
            {l.price_negotiable && <p className="text-sm text-muted-foreground">Price negotiable</p>}
            {where && <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" aria-hidden />{where}</p>}

            <div className="mt-4 border-t pt-4">
              <p className="text-sm text-muted-foreground">{l.dealer ? "Dealer" : "Private seller"}</p>
              <p className="flex items-center gap-1 font-semibold">
                {l.dealer ? <Link href={`/dealers/${l.dealer.slug}/`} className="hover:underline">{sellerName}</Link> : sellerName}
                {l.dealer?.verification_status === "verified" && <BadgeCheck className="size-4 text-primary" aria-label="Verified dealer" />}
              </p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <SaveButton listingId={l.id} returnTo={canonical} />
              {phone && (
                <Button asChild variant="outline"><a href={`tel:${phone}`}><Phone className="size-4" aria-hidden />Call</a></Button>
              )}
              {whatsapp && (
                <Button asChild variant="outline">
                  <a href={whatsappLink(whatsapp, `Hi, I saw your ${name} on ${site.name}: ${site.url}${canonical}`)} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="size-4" aria-hidden />WhatsApp
                  </a>
                </Button>
              )}
            </div>
          </div>
          <div className="rounded-lg border p-5">
            <h2 className="mb-3 font-semibold">Message the seller</h2>
            <EnquiryForm listingId={l.id} title={name} />
          </div>
          <p className="px-1 text-xs text-muted-foreground">Never pay a deposit before seeing the car and its papers in person.</p>
          <ReportForm listingId={l.id} />
        </aside>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similar-heading" className="mt-12">
          <h2 id="similar-heading" className="text-xl font-semibold">Similar cars</h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((s) => <li key={s.id}><ListingCard listing={s} /></li>)}
          </ul>
        </section>
      )}

      {!l.is_demo && <ViewBeacon listingId={l.id} />}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Car",
          name,
          url: `${site.url}${canonical}`,
          ...(images[0] ? { image: images.map((i) => i.src) } : {}),
          ...(l.make ? { brand: { "@type": "Brand", name: l.make.name } } : {}),
          ...(l.model ? { model: l.model.name } : {}),
          vehicleModelDate: String(l.year),
          mileageFromOdometer: { "@type": "QuantitativeValue", value: l.mileage_km, unitCode: "KMT" },
          itemCondition: l.condition === "new" ? "https://schema.org/NewCondition" : "https://schema.org/UsedCondition",
          ...(l.fuel ? { fuelType: label(FUEL_TYPES, l.fuel) } : {}),
          ...(l.transmission ? { vehicleTransmission: label(TRANSMISSIONS, l.transmission) } : {}),
          ...(l.exterior_colour ? { color: l.exterior_colour } : {}),
          offers: {
            "@type": "Offer",
            price: l.price_aed,
            priceCurrency: "AED",
            availability: "https://schema.org/InStock",
            url: `${site.url}${canonical}`,
            seller: { "@type": l.dealer ? "AutoDealer" : "Person", name: sellerName },
          },
        }}
      />
    </div>
  );
}
