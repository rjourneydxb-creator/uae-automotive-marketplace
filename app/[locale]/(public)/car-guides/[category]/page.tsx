import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { GUIDE_CATEGORIES, GUIDES, guidePath } from "@/lib/guides";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(GUIDE_CATEGORIES).map((category) => ({ category }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/car-guides/[category]">): Promise<Metadata> {
  const { category } = await params;
  const cat = GUIDE_CATEGORIES[category as keyof typeof GUIDE_CATEGORIES];
  if (!cat) return {};
  return { title: `${cat.name} Guides`, description: cat.description, alternates: { canonical: `/car-guides/${category}/` } };
}

export default async function CategoryPage({ params }: PageProps<"/[locale]/car-guides/[category]">) {
  const { category } = await params;
  const cat = GUIDE_CATEGORIES[category as keyof typeof GUIDE_CATEGORIES];
  if (!cat) notFound();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Car guides", href: "/car-guides/" }, { name: cat.name, href: `/car-guides/${category}/` }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{cat.name}</h1>
      <p className="mt-2 text-muted-foreground">{cat.description}</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.filter((g) => g.category === category).map((g) => (
          <li key={g.slug}><Link href={guidePath(g)} className="block h-full rounded-lg border p-4 hover:border-primary"><p className="font-semibold">{g.title}</p><p className="mt-1 text-sm text-muted-foreground">{g.description}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
