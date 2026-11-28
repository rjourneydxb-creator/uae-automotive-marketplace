import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { whatsappLink } from "@/lib/listings";
import { LeadStatusSelect } from "@/components/dashboard/lead-status-select";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const user = await requireUser("/dashboard/enquiries/");
  const supabase = await createClient();
  const { data: leads } = await supabase
    .from("leads")
    .select("id, name, phone, email, message, status, created_at, listing:listings(id, title)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Enquiries</h1>
      {!leads?.length ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No enquiries yet. Messages from buyers appear here.</p>
      ) : (
        <ul className="space-y-3">
          {leads.map((l) => {
            const listing = l.listing as unknown as { id: string; title: string } | null;
            return (
              <li key={l.id} className="space-y-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{l.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(l.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}
                      {listing && <> · about <Link href={`/dashboard/listings/${listing.id}/`} className="underline">{listing.title}</Link></>}
                    </p>
                  </div>
                  <LeadStatusSelect id={l.id} value={l.status} />
                </div>
                {l.message && <p className="whitespace-pre-line text-sm">{l.message}</p>}
                <div className="flex flex-wrap gap-3 text-sm">
                  {l.phone && <a href={`tel:${l.phone}`} className="flex items-center gap-1 text-primary hover:underline"><Phone className="size-4" aria-hidden />{l.phone}</a>}
                  {l.phone && <a href={whatsappLink(l.phone, `Hi ${l.name}, thanks for your enquiry about the ${listing?.title ?? "car"}.`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline"><MessageCircle className="size-4" aria-hidden />WhatsApp</a>}
                  {l.email && <a href={`mailto:${l.email}`} className="flex items-center gap-1 text-primary hover:underline"><Mail className="size-4" aria-hidden />{l.email}</a>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
