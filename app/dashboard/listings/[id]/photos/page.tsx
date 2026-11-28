import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getEditableListing } from "@/lib/data/my-listings";
import { PhotoManager } from "@/components/sell/photo-manager";
import { SellSteps } from "@/components/sell/sell-steps";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Photos" };

export default async function PhotosPage({ params }: PageProps<"/dashboard/listings/[id]/photos">) {
  const { id } = await params;
  const user = await requireUser(`/dashboard/listings/${id}/photos/`);
  const listing = await getEditableListing(id);
  if (!listing) notFound();

  return (
    <div className="max-w-4xl space-y-6">
      <SellSteps current={3} />
      <div>
        <h1 className="text-2xl font-semibold">Photos of your {listing.title}</h1>
        <p className="text-sm text-muted-foreground">Add at least one photo. Listings with 8 or more clear photos get far more enquiries.</p>
      </div>
      {/* Photos live under the uploader's folder, so a dealer colleague's uploads use their own id. */}
      <PhotoManager listingId={listing.id} userId={user.id} initial={listing.images} title={listing.title} />
      <div className="flex justify-between border-t pt-4">
        <Button asChild variant="outline"><Link href={`/dashboard/listings/${listing.id}/edit/`}>Back to details</Link></Button>
        <Button asChild><Link href={`/dashboard/listings/${listing.id}/`}>Next: review</Link></Button>
      </div>
    </div>
  );
}
