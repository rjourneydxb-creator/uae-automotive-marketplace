import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { GUIDE_CATEGORIES, GUIDES, guidePath } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Car Buying & Selling Guides for the UAE",
  description: "Practical guides to buying, selling and financing a car in the UAE: checklists, specs, photos and loans.",
  alternates: { canonical: "/car-guides/" },
};

export default function GuidesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Car guides", href: "/car-guides/" }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Car guides</h1>
      <p className="mt-2 text-muted-foreground">Straightforward advice for buying, selling and financing a car in the UAE.</p>
      {Object.entries(GUIDE_CATEGORIES).map(([key, cat]) => (
        <section key={key} className="mt-10">
          <h2 className="text-xl font-semibold"><Link href={`/car-guides/${key}/`} className="hover:underline">{cat.name}</Link></h2>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {GUIDES.filter((g) => g.category === key).map((g) => (
              <li key={g.slug}><Link href={guidePath(g)} className="block h-full rounded-lg border p-4 hover:border-primary"><p className="font-semibold">{g.title}</p><p className="mt-1 text-sm text-muted-foreground">{g.description}</p></Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
