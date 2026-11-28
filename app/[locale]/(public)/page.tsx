import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { BadgeCheck, MessageCircle, ShieldCheck } from "lucide-react";
import { HeroSearch } from "@/components/search/hero-search";
import { ListingCard } from "@/components/listings/listing-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { getEmirates, getMakes, getModels } from "@/lib/data/reference";
import { getFeaturedListings } from "@/lib/search/query";
import { CATEGORY_LIST } from "@/lib/search/categories";
import { site } from "@/lib/site";

export const revalidate = 600;

export const metadata: Metadata = {
  title: { absolute: site.defaultTitle },
  description: site.description,
  alternates: { canonical: "/" },
};

const faqs = [
  { q: "How do I buy a car on " + site.name + "?", a: "Search by make, price and emirate, open a listing, then call, WhatsApp or message the seller directly. Always inspect the car and its registration papers before paying anything." },
  { q: "What does GCC spec mean?", a: "GCC spec cars are built for Gulf conditions, usually with stronger cooling and air conditioning, and are supported by local dealer warranties and service networks." },
  { q: "Is it free to list my car?", a: "Yes. Private sellers can list a car for free. Dealers can create a business profile and manage their stock from a dealer dashboard." },
  { q: "Are dealers verified?", a: "Dealers that submit a valid UAE trade licence are checked by our team and show a verified badge on their profile and listings." },
];

export default async function HomePage() {
  const [featured, makes, models, emirates] = await Promise.all([getFeaturedListings(8), getMakes(), getModels(), getEmirates()]);
  const makeSlug = new Map(makes.map((m) => [m.id, m.slug]));
  const popularMakes = makes.filter((m) => m.is_popular).slice(0, 18);

  return (
    <>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:py-20">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">New and used cars for sale across the UAE</h1>
          <p className="mt-4 max-w-2xl text-lg opacity-90">Compare prices from private sellers and verified dealers in Dubai, Abu Dhabi, Sharjah and every emirate.</p>
          <div className="mt-8 max-w-5xl">
            <HeroSearch
              makes={makes}
              models={models.map((m) => ({ slug: m.slug, name: m.name, make: makeSlug.get(m.make_id) ?? "" }))}
              emirates={emirates}
            />
          </div>
          <ul className="mt-6 flex flex-wrap gap-2 text-sm">
            {CATEGORY_LIST.slice(1).map((c) => (
              <li key={c.path}><Link href={c.path} className="inline-block rounded-full border border-primary-foreground/30 px-3 py-1 hover:bg-primary-foreground/10">{c.name}</Link></li>
            ))}
          </ul>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="featured-heading">
          <div className="flex items-end justify-between gap-4">
            <h2 id="featured-heading" className="text-2xl font-bold">Featured cars</h2>
            <Link href="/cars-for-sale/" className="text-sm font-medium text-primary hover:underline">See all cars</Link>
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((l, i) => <li key={l.id}><ListingCard listing={l} priority={i < 2} /></li>)}
          </ul>
        </section>
      )}

      <section className="bg-muted" aria-labelledby="makes-heading">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <h2 id="makes-heading" className="text-2xl font-bold">Browse by make</h2>
          <ul className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {popularMakes.map((m) => (
              <li key={m.slug}>
                <Link href={`/cars-for-sale/${m.slug}/`} className="block rounded-md border bg-background px-3 py-2.5 text-center text-sm font-medium hover:border-primary">{m.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12" aria-labelledby="emirates-heading">
        <h2 id="emirates-heading" className="text-2xl font-bold">Browse by emirate</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {emirates.map((e) => (
            <li key={e.slug}><Link href={`/used-cars-for-sale/${e.slug}/`} className="inline-block rounded-full border px-4 py-1.5 text-sm hover:bg-muted">Used cars in {e.name}</Link></li>
          ))}
        </ul>
      </section>

      <section className="border-y bg-secondary/40" aria-labelledby="why-heading">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <h2 id="why-heading" className="sr-only">Why use {site.name}</h2>
          {[
            { icon: MessageCircle, title: "Contact sellers directly", text: "Call, WhatsApp or message the seller. No middleman and no fees for buyers." },
            { icon: BadgeCheck, title: "Verified dealers", text: "Dealers with a checked UAE trade licence carry a verified badge." },
            { icon: ShieldCheck, title: "Moderated listings", text: "Every listing is reviewed before it goes live, and you can report anything suspicious." },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3">
              <Icon className="size-6 shrink-0 text-primary" aria-hidden />
              <div><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm text-muted-foreground">{text}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col items-start justify-between gap-4 rounded-lg bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Selling a car?</h2>
            <p className="mt-1 opacity-90">List it for free and reach buyers across all seven emirates.</p>
          </div>
          <Button asChild size="lg" variant="secondary"><Link href="/sell-your-car/">Sell your car</Link></Button>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 pb-16" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold">Frequently asked questions</h2>
        <div className="mt-6 divide-y rounded-lg border">
          {faqs.map((f) => (
            <details key={f.q} className="group p-4">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.url }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.url }} />
    </>
  );
}
