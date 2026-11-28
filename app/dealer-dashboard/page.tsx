import Link from "next/link";
import { Plus } from "lucide-react";
import { getMyDealer } from "@/lib/data/dealers";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { daysAgoIso } from "@/lib/utils";

export default async function DealerOverview() {
  const mine = (await getMyDealer())!;
  const supabase = await createClient();
  const since = daysAgoIso(30);
  const [{ data: listings }, newLeads, leads30] = await Promise.all([
    supabase.from("listings").select("id, title, status, view_count").eq("dealer_id", mine.dealer.id).neq("status", "archived"),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("dealer_id", mine.dealer.id).eq("status", "new"),
    supabase.from("leads").select("listing_id").eq("dealer_id", mine.dealer.id).gte("created_at", since),
  ]);
  const all = listings ?? [];
  const live = all.filter((l) => l.status === "published");
  const views = all.reduce((s, l) => s + (l.view_count ?? 0), 0);
  const leadsByListing = new Map<string, number>();
  (leads30.data ?? []).forEach((l) => l.listing_id && leadsByListing.set(l.listing_id, (leadsByListing.get(l.listing_id) ?? 0) + 1));
  const top = [...live].sort((a, b) => (b.view_count ?? 0) - (a.view_count ?? 0)).slice(0, 8);

  const tiles = [
    { label: "Live cars", value: live.length, href: "/dealer-dashboard/inventory/" },
    { label: "In review or draft", value: all.filter((l) => ["draft", "pending_review", "rejected"].includes(l.status)).length, href: "/dealer-dashboard/inventory/" },
    { label: "New leads", value: newLeads.count ?? 0, href: "/dealer-dashboard/leads/" },
    { label: "Leads in 30 days", value: leads30.data?.length ?? 0, href: "/dealer-dashboard/leads/" },
    { label: "Total listing views", value: views, href: "/dealer-dashboard/inventory/" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <Button asChild><Link href={`/dashboard/listings/new/?dealer=${mine.dealer.id}`}><Plus className="size-4" aria-hidden />Add a car</Link></Button>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => <li key={t.label}><Link href={t.href} className="block rounded-lg border p-4 hover:border-primary"><p className="text-3xl font-bold">{t.value.toLocaleString("en-AE")}</p><p className="text-sm text-muted-foreground">{t.label}</p></Link></li>)}
      </ul>
      {top.length > 0 && (
        <section>
          <h2 className="font-semibold">Most viewed live cars</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-muted-foreground"><tr><th className="py-2">Car</th><th className="py-2 text-right">Views</th><th className="py-2 text-right">Leads (30 days)</th></tr></thead>
            <tbody className="divide-y">
              {top.map((l) => <tr key={l.id}><td className="py-2"><Link href={`/dashboard/listings/${l.id}/`} className="hover:underline">{l.title}</Link></td><td className="py-2 text-right">{l.view_count}</td><td className="py-2 text-right">{leadsByListing.get(l.id) ?? 0}</td></tr>)}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
