import { ListingDetailPage, listingMetadata } from "@/components/listings/listing-detail";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[locale]/used-cars/[slug]">) {
  return listingMetadata("used", (await params).slug);
}

export default async function Page({ params }: PageProps<"/[locale]/used-cars/[slug]">) {
  return <ListingDetailPage condition="used" param={(await params).slug} />;
}
