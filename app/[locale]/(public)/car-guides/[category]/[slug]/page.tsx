import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { JsonLd } from "@/components/seo/json-ld";
import { GUIDE_CATEGORIES, GUIDES, guidePath } from "@/lib/guides";
import { site } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDES.map((g) => ({ category: g.category, slug: g.slug }));
}

function find(category: string, slug: string) {
  return GUIDES.find((g) => g.category === category && g.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/[locale]/car-guides/[category]/[slug]">): Promise<Metadata> {
  const { category, slug } = await params;
  const g = find(category, slug);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: guidePath(g) }, openGraph: { type: "article", title: g.title, description: g.description, url: guidePath(g) } };
}

export default async function GuidePage({ params }: PageProps<"/[locale]/car-guides/[category]/[slug]">) {
  const { category, slug } = await params;
  const g = find(category, slug);
  if (!g) notFound();
  const cat = GUIDE_CATEGORIES[g.category];
  const related = GUIDES.filter((x) => x.slug !== g.slug).slice(0, 3);
  const updated = new Date(g.updated).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Car guides", href: "/car-guides/" }, { name: cat.name, href: `/car-guides/${g.category}/` }, { name: g.title, href: guidePath(g) }]} />
      <article className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight">{g.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Updated {updated}</p>
        <p className="mt-4 text-lg text-muted-foreground">{g.description}</p>
        {g.sections.map((s) => (
          <section key={s.heading} className="mt-8">
            <h2 className="text-xl font-semibold">{s.heading}</h2>
            {s.blocks.map((b, i) => b.type === "p"
              ? <p key={i} className="mt-3 leading-relaxed">{b.text}</p>
              : <ul key={i} className="mt-3 list-disc space-y-1.5 ps-5">{b.items.map((it) => <li key={it}>{it}</li>)}</ul>)}
          </section>
        ))}
        {g.slug === "car-loan-basics" && <p className="mt-4"><Link href="/car-loan-calculator/" className="font-medium text-primary underline">Open the car loan calculator</Link></p>}
        {g.faqs.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-semibold">Frequently asked questions</h2>
            <div className="mt-4 divide-y rounded-lg border">
              {g.faqs.map((f) => <details key={f.q} className="p-4"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-sm text-muted-foreground">{f.a}</p></details>)}
            </div>
          </section>
        )}
      </article>
      <aside className="mt-12 border-t pt-6">
        <h2 className="font-semibold">More guides</h2>
        <ul className="mt-3 space-y-2">{related.map((r) => <li key={r.slug}><Link href={guidePath(r)} className="text-primary hover:underline">{r.title}</Link></li>)}</ul>
      </aside>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, author: { "@type": "Organization", name: site.name }, publisher: { "@type": "Organization", name: site.name }, mainEntityOfPage: `${site.url}${guidePath(g)}` }} />
      {g.faqs.length > 0 && <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />}
    </div>
  );
}
