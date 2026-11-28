import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, Globe, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { ListingCard } from "@/components/listings/listing-card";
import { Button } from "@/components/ui/button";
import { dealerLogoUrl, getDealerBySlug, getDealerInventory } from "@/lib/data/dealers";
import { whatsappLink } from "@/lib/listings";
import { site } from "@/lib/site";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[locale]/dealers/[slug]">): Promise<Metadata> {
  const d = await getDealerBySlug((await params).slug);
  if (!d) return {};
  const where = d.location?.parent?.name ?? d.location?.name;
  return {
    title: `${d.business_name}${where ? ` - Car Dealer in ${where}` : ""}`,
    description: `Browse cars for sale from ${d.business_name}${where ? `, a verified car dealer in ${where}` : ""}. Contact the showroom directly on ${site.name}.`,
    alternates: { canonical: `/dealers/${d.slug}/` },
  };
}

export default async function DealerPage({ params }: PageProps<"/[locale]/dealers/[slug]">) {
  const d = await getDealerBySlug((await params).slug);
  if (!d) notFound();
  const cars = await getDealerInventory(d.id);
  const logo = dealerLogoUrl(d.logo_path);
  const where = d.location ? (d.location.parent ? `${d.location.name}, ${d.location.parent.name}` : d.location.name) : null;
  const mapQuery = [d.business_name, d.address, where].filter(Boolean).join(", ");
  const emirate = d.location?.parent ?? d.location;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Car dealers", href: "/car-dealers/" }, ...(emirate ? [{ name: emirate.name, href: `/car-dealers/${emirate.slug}/` }] : []), { name: d.business_name, href: `/dealers/${d.slug}/` }]} />
      <header className="mt-4 flex flex-col gap-6 rounded-lg border p-6 md:flex-row">
        <span className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted text-3xl font-bold text-primary">
          {logo ? <Image src={logo} alt={`${d.business_name} logo`} fill sizes="96px" className="object-contain" /> : d.business_name.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <h1 className="flex flex-wrap items-center gap-2 text-3xl font-bold tracking-tight">{d.business_name}<span className="flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-sm font-medium text-primary"><BadgeCheck className="size-4" aria-hidden />Verified dealer</span></h1>
          {(d.address || where) && <p className="flex items-center gap-1 text-muted-foreground"><MapPin className="size-4 shrink-0" aria-hidden />{[d.address, where].filter(Boolean).join(", ")} · <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`} target="_blank" rel="noopener noreferrer" className="text-primary underline">Open in Google Maps</a></p>}
          {d.description && <p className="max-w-3xl whitespace-pre-line text-sm">{d.description}</p>}
          <div className="flex flex-wrap gap-2 pt-2">
            {d.phone && <Button asChild variant="outline"><a href={`tel:${d.phone}`}><Phone className="size-4" aria-hidden />Call</a></Button>}
            {(d.whatsapp ?? d.phone) && <Button asChild variant="outline"><a href={whatsappLink((d.whatsapp ?? d.phone)!, `Hi, I found ${d.business_name} on ${site.name}.`)} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4" aria-hidden />WhatsApp</a></Button>}
            {d.email && <Button asChild variant="outline"><a href={`mailto:${d.email}`}><Mail className="size-4" aria-hidden />Email</a></Button>}
            {d.website && <Button asChild variant="outline"><a href={d.website} target="_blank" rel="noopener noreferrer nofollow"><Globe className="size-4" aria-hidden />Website</a></Button>}
          </div>
        </div>
      </header>

      <section className="mt-10" aria-labelledby="stock-heading">
        <h2 id="stock-heading" className="text-2xl font-bold">Cars for sale ({cars.length})</h2>
        {cars.length === 0 ? <p className="mt-4 text-muted-foreground">This dealer has no cars listed right now.</p> : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cars.map((c) => <li key={c.id}><ListingCard listing={c} /></li>)}</ul>
        )}
      </section>

      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "AutoDealer",
        name: d.business_name,
        url: `${site.url}/dealers/${d.slug}/`,
        ...(logo ? { logo } : {}),
        ...(d.phone ? { telephone: d.phone } : {}),
        ...(d.address || where ? { address: { "@type": "PostalAddress", streetAddress: d.address ?? undefined, addressLocality: d.location?.name, addressRegion: d.location?.parent?.name ?? d.location?.name, addressCountry: "AE" } } : {}),
      }} />
    </div>
  );
}
