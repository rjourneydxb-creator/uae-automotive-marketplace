import Link from "next/link";
import { staffDb } from "@/lib/data/admin";
import { cn } from "@/lib/utils";
import { DealerReview } from "@/components/admin/dealer-review";

export const metadata = { title: "Dealers" };

const TABS = [
  { status: "submitted", label: "Waiting for verification" },
  { status: "verified", label: "Verified" },
  { status: "rejected", label: "Rejected" },
  { status: "unverified", label: "Not submitted" },
] as const;

export default async function AdminDealers({ searchParams }: PageProps<"/admin/dealers">) {
  const sp = await searchParams;
  const status = TABS.find((t) => t.status === sp.status)?.status ?? "submitted";
  const db = await staffDb();
  const { data } = await db
    .from("dealers")
    .select("id, business_name, slug, trade_licence_no, trade_licence_expiry, licence_doc_path, phone, email, website, address, verification_status, rejection_reason, created_at, location:locations(name), owner:profiles!dealers_owner_id_fkey(full_name)")
    .eq("verification_status", status)
    .order("created_at", { ascending: true })
    .limit(100);

  // Private licence files: short-lived signed links (staff can read the bucket).
  const links = new Map<string, string>();
  await Promise.all((data ?? []).filter((d) => d.licence_doc_path).map(async (d) => {
    const { data: s } = await db.storage.from("dealer-documents").createSignedUrl(d.licence_doc_path!, 600);
    if (s?.signedUrl) links.set(d.id, s.signedUrl);
  }));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Dealers</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Status">
        {TABS.map((t) => <Link key={t.status} href={`/admin/dealers/?status=${t.status}`} className={cn("rounded-full border px-3 py-1 text-sm", t.status === status ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{t.label}</Link>)}
      </nav>
      {!data?.length ? <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">Nothing here.</p> : (
        <ul className="space-y-3">
          {data.map((d) => {
            const loc = d.location as unknown as { name: string } | null;
            const owner = d.owner as unknown as { full_name: string | null } | null;
            const expired = d.trade_licence_expiry && new Date(d.trade_licence_expiry) < new Date();
            return (
              <li key={d.id} className="space-y-2 rounded-lg border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{d.business_name}</p>
                    <p className="text-sm text-muted-foreground">{loc?.name ?? "No emirate"} · Owner: {owner?.full_name ?? "Unnamed"} · Signed up {new Date(d.created_at).toLocaleDateString("en-GB")}</p>
                  </div>
                  {d.verification_status === "verified" && <Link href={`/dealers/${d.slug}/`} className="text-sm text-primary hover:underline">Public profile</Link>}
                </div>
                <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <div><dt className="inline text-muted-foreground">Licence no: </dt><dd className="inline">{d.trade_licence_no ?? "-"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Expiry: </dt><dd className={cn("inline", expired && "font-semibold text-destructive")}>{d.trade_licence_expiry ?? "-"}{expired ? " (expired)" : ""}</dd></div>
                  <div><dt className="inline text-muted-foreground">Phone: </dt><dd className="inline">{d.phone ?? "-"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Email: </dt><dd className="inline">{d.email ?? "-"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Address: </dt><dd className="inline">{d.address ?? "-"}</dd></div>
                  <div><dt className="inline text-muted-foreground">Website: </dt><dd className="inline">{d.website ?? "-"}</dd></div>
                </dl>
                {links.get(d.id) ? <a href={links.get(d.id)} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-primary underline">Open licence copy (link valid 10 minutes)</a> : <p className="text-sm text-destructive">No licence file uploaded</p>}
                {d.rejection_reason && <p className="text-sm text-red-800">Last reason: {d.rejection_reason}</p>}
                <DealerReview id={d.id} status={d.verification_status} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
