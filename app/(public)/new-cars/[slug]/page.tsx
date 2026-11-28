import { ListingDetailPage, listingMetadata } from "@/components/listings/listing-detail";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/new-cars/[slug]">) {
  return listingMetadata("new", (await params).slug);
}

export default async function Page({ params }: PageProps<"/new-cars/[slug]">) {
  return <ListingDetailPage condition="new" param={(await params).slug} />;
}
