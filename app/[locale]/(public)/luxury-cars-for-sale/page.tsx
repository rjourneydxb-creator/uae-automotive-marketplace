import { SearchPage, searchMetadata } from "@/components/search/search-page";
import { CATEGORIES } from "@/lib/search/categories";

const category = CATEGORIES.luxury;

export function generateMetadata({ searchParams }: PageProps<"/[locale]/luxury-cars-for-sale">) {
  return searchMetadata(category, searchParams);
}

export default function Page({ searchParams }: PageProps<"/[locale]/luxury-cars-for-sale">) {
  return <SearchPage category={category} searchParams={searchParams} />;
}
