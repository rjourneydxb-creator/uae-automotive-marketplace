import Link from "next/link";
import { staffDb } from "@/lib/data/admin";
import { REPORT_REASONS } from "@/lib/validation/listing";
import { ReportActions } from "@/components/admin/small-actions";

export const metadata = { title: "Reports" };

export default async function ReportsPage() {
  const db = await staffDb();
  const { data } = await db
    .from("listing_reports")
    .select("id, reason, details, status, created_at, listing:listings(id, title, status)")
    .in("status", ["open", "reviewing"])
    .order("created_at", { ascending: true })
    .limit(100);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Reports</h1>
      {!data?.length ? <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">No open reports.</p> : (
        <ul className="space-y-3">
          {data.map((r) => {
            const listing = r.listing as unknown as { id: string; title: string; status: string } | null;
            return (
              <li key={r.id} className="space-y-2 rounded-lg border p-4">
                <p className="font-semibold">{REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS] ?? r.reason} <span className="text-xs font-normal text-muted-foreground">({r.status})</span></p>
                {listing && <Link href={`/admin/listings/${listing.id}/`} className="text-sm text-primary hover:underline">{listing.title} ({listing.status})</Link>}
                {r.details && <p className="text-sm">{r.details}</p>}
                <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dubai" })}</p>
                <ReportActions id={r.id} status={r.status} />
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">To take a listing down, open it and use Take down. Then mark the report as actioned.</p>
    </div>
  );
}
