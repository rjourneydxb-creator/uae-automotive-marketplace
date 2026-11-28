import { requireUser } from "@/lib/auth/session";
import { getListingFormOptions } from "@/lib/data/form-options";
import { ListingForm } from "@/components/sell/listing-form";
import { getMyDealer } from "@/lib/data/dealers";

export const metadata = { title: "Sell your car" };

export default async function NewListingPage({ searchParams }: PageProps<"/dashboard/listings/new">) {
  const user = await requireUser("/dashboard/listings/new/");
  const sp = await searchParams;
  const [options, mine] = await Promise.all([getListingFormOptions(), sp.dealer ? getMyDealer() : null]);
  const dealer = mine && mine.dealer.id === sp.dealer ? mine.dealer : null;
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{dealer ? `Add a car to ${dealer.business_name}` : "Sell your car"}</h1>
        <p className="text-sm text-muted-foreground">Your listing is saved as a draft. Nothing goes live until you submit it and our team approves it.</p>
      </div>
      <ListingForm
        initial={dealer
          ? { condition: "used", dealer_id: dealer.id, location_id: dealer.location_id, contact_name: dealer.business_name, contact_phone: dealer.phone, contact_whatsapp: dealer.whatsapp ?? dealer.phone }
          : { condition: "used", contact_name: user.profile?.full_name ?? "", contact_phone: user.profile?.phone ?? "", contact_whatsapp: user.profile?.phone ?? "" }}
        {...options}
      />
    </div>
  );
}
