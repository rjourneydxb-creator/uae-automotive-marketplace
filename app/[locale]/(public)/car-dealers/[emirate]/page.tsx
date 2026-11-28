import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DealerDirectory } from "@/components/dealer/directory";
import { getEmirates } from "@/lib/data/reference";
import { getVerifiedDealers } from "@/lib/data/dealers";

export const revalidate = 600;

export async function generateStaticParams() {
  return (await getEmirates()).map((e) => ({ emirate: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/car-dealers/[emirate]">): Promise<Metadata> {
  const { emirate } = await params;
  const e = (await getEmirates()).find((x) => x.slug === emirate);
  if (!e) return {};
  const any = (await getVerifiedDealers()).length > 0;
  return {
    title: `Car Dealers in ${e.name} | Verified Showrooms`,
    description: `Verified car dealers and showrooms in ${e.name}. Browse their new and used cars and contact them directly.`,
    alternates: { canonical: `/car-dealers/${e.slug}/` },
    // Thin pages stay out of the index until there are dealers.
    robots: any ? undefined : { index: false, follow: true },
  };
}

export default async function Page({ params }: PageProps<"/[locale]/car-dealers/[emirate]">) {
  const { emirate } = await params;
  if (!(await getEmirates()).some((e) => e.slug === emirate)) notFound();
  return <DealerDirectory emirateSlug={emirate} />;
}
