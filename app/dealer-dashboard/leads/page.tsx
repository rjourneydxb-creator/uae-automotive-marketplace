import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { getMyDealer } from "@/lib/data/dealers";
import { createClient } from "@/lib/supabase/server";
import { whatsappLink } from "@/lib/listings";
import { cn } from "@/lib/utils";
import { LeadStatusSelect, LEAD_STATUSES } from "@/components/dashboard/lead-status-select";
import { LeadNotes } from "@/components/dealer/lead-notes";

export const metadata = { title: "Leads" };

export default async function DealerLeads({ searchParams }: PageProps<"/dealer-dashboard/leads">) {
  const mine = (await getMyDealer())!;
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in LEAD_STATUSES ? sp.status : null;
  const supabase = await createClient();
  let q = supabase.from("leads").select("id, name, phone, email, message, status, notes, created_at, listing:listings(id, title)").eq("dealer_id", mine.dealer.id).order("created_at", { ascending: false }).limit(300);
  if (status) q = q.eq("status", status);
  const { data: leads } = await q;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Leads</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Filter by status">
        <Link href="/dealer-dashboard/leads/" className={cn("rounded-full border px-3 py-1 text-sm", !status ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>All</Link>
        {Object.entries(LEAD_STATUSES).map(([k, v]) => <Link key={k} href={`/dealer-dashboard/leads/?status=${k}`} className={cn("rounded-full border px-3 py-1 text-sm", status === k ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{v}</Link>)}
      </nav>
      {!leads?.length ? <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No leads here yet.</p> : (
        <ul className="space-y-3">
          {leads.map((l) => {
            const listing = l.listing as unknown as { id: string; title: string } | null;
            return (
              <li key={l.id} className="grid gap-3 rounded-lg border p-4 md:grid-cols-[1fr_260px]">
                <div className="space-y-2">
                  <p className="font-semibold">{l.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(l.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}
                    {listing && <> · <Link href={`/dashboard/listings/${listing.id}/`} className="underline">{listing.title}</Link></>}
                  </p>
                  {l.message && <p className="whitespace-pre-line text-sm">{l.message}</p>}
                  <div className="flex flex-wrap gap-3 text-sm">
                    {l.phone && <a href={`tel:${l.phone}`} className="flex items-center gap-1 text-primary hover:underline"><Phone className="size-4" aria-hidden />{l.phone}</a>}
                    {l.phone && <a href={whatsappLink(l.phone, `Hi ${l.name}, thanks for your enquiry about the ${listing?.title ?? "car"}.`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-primary hover:underline"><MessageCircle className="size-4" aria-hidden />WhatsApp</a>}
                    {l.email && <a href={`mailto:${l.email}`} className="flex items-center gap-1 text-primary hover:underline"><Mail className="size-4" aria-hidden />{l.email}</a>}
                  </div>
                </div>
                <div className="space-y-2">
                  <LeadStatusSelect id={l.id} value={l.status} />
                  <LeadNotes id={l.id} initial={l.notes ?? ""} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
