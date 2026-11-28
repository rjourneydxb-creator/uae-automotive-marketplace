import { SearchPage, searchMetadata } from "@/components/search/search-page";
import { CATEGORIES } from "@/lib/search/categories";

const category = CATEGORIES.all;

export function generateMetadata({ searchParams }: PageProps<"/cars-for-sale">) {
  return searchMetadata(category, searchParams);
}

export default function Page({ searchParams }: PageProps<"/cars-for-sale">) {
  return <SearchPage category={category} searchParams={searchParams} />;
}
