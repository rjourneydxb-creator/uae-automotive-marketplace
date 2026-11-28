import { SearchPage, searchMetadata } from "@/components/search/search-page";
import { CATEGORIES } from "@/lib/search/categories";

const category = CATEGORIES.under50k;

export function generateMetadata({ searchParams }: PageProps<"/[locale]/used-cars-under-50000-aed">) {
  return searchMetadata(category, searchParams);
}

export default function Page({ searchParams }: PageProps<"/[locale]/used-cars-under-50000-aed">) {
  return <SearchPage category={category} searchParams={searchParams} />;
}
