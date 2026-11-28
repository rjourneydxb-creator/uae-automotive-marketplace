import Link from "next/link";
import { getMyDealer } from "@/lib/data/dealers";
import { requireUser } from "@/lib/auth/session";
import { getEmirates } from "@/lib/data/reference";
import { DealerForm } from "@/components/dealer/dealer-form";
import { updateDealer } from "@/app/dealer-dashboard/actions";

export const metadata = { title: "Dealer profile" };

export default async function DealerProfilePage() {
  const user = await requireUser("/dealer-dashboard/profile/");
  const mine = (await getMyDealer())!;
  const emirates = await getEmirates();
  const d = mine.dealer;
  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dealer profile</h1>
        {d.verification_status === "verified" && <Link href={`/dealers/${d.slug}/`} className="text-sm text-primary hover:underline">View public profile</Link>}
      </div>
      {mine.role === "sales" ? (
        <p className="text-sm text-muted-foreground">Only the owner or a manager can edit the dealer profile.</p>
      ) : (
        <>
          {d.verification_status === "verified" && <p className="text-sm text-muted-foreground">Changing the business name or licence details sends your profile back for a quick re-check.</p>}
          <DealerForm action={updateDealer} userId={user.id} emirates={emirates.map(({ id, name }) => ({ id, name }))} submitLabel="Save profile"
            initial={{ business_name: d.business_name, description: d.description, trade_licence_no: d.trade_licence_no, trade_licence_expiry: d.trade_licence_expiry, licence_doc_path: d.licence_doc_path, logo_path: d.logo_path, location_id: d.location_id, address: d.address, phone: d.phone, whatsapp: d.whatsapp, email: d.email, website: d.website }} />
        </>
      )}
    </div>
  );
}
