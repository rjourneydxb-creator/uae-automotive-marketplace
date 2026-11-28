import { requireUser } from "@/lib/auth/session";
import { getListingFormOptions } from "@/lib/data/form-options";
import { ListingForm } from "@/components/sell/listing-form";

export const metadata = { title: "Sell your car" };

export default async function NewListingPage() {
  const user = await requireUser("/dashboard/listings/new/");
  const options = await getListingFormOptions();
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Sell your car</h1>
        <p className="text-sm text-muted-foreground">Your listing is saved as a draft. Nothing goes live until you submit it and our team approves it.</p>
      </div>
      <ListingForm
        initial={{ condition: "used", contact_name: user.profile?.full_name ?? "", contact_phone: user.profile?.phone ?? "", contact_whatsapp: user.profile?.phone ?? "" }}
        {...options}
      />
    </div>
  );
}
