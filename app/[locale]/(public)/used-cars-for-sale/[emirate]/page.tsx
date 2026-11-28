import { notFound } from "next/navigation";
import { SearchPage, searchMetadata } from "@/components/search/search-page";
import { LandingLinks } from "@/components/search/landing-links";
import { resolveLanding } from "@/lib/search/landing";

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/used-cars-for-sale/[emirate]">) {
  const landing = await resolveLanding({ ...(await params), usedOnly: true });
  return landing ? searchMetadata(landing.category, searchParams) : {};
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/used-cars-for-sale/[emirate]">) {
  const landing = await resolveLanding({ ...(await params), usedOnly: true });
  if (!landing) notFound();
  return <SearchPage category={landing.category} searchParams={searchParams}><LandingLinks groups={landing.links} /></SearchPage>;
}
