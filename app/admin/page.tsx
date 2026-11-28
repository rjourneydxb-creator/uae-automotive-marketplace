import Link from "next/link";
import { staffDb } from "@/lib/data/admin";

export default async function AdminHome() {
  const db = await staffDb();
  const [pending, reports, messages, live, dealers] = await Promise.all([
    db.from("listings").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    db.from("listing_reports").select("id", { count: "exact", head: true }).in("status", ["open", "reviewing"]),
    db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
    db.from("listings").select("id", { count: "exact", head: true }).eq("status", "published"),
    db.from("dealers").select("id", { count: "exact", head: true }).eq("verification_status", "submitted"),
  ]);
  const tiles = [
    { label: "Listings waiting for review", value: pending.count ?? 0, href: "/admin/listings/" },
    { label: "Dealers waiting for verification", value: dealers.count ?? 0, href: "/admin/dealers/" },
    { label: "Open reports", value: reports.count ?? 0, href: "/admin/reports/" },
    { label: "New contact messages", value: messages.count ?? 0, href: "/admin/messages/" },
    { label: "Live listings", value: live.count ?? 0, href: "/admin/listings/?status=published" },
  ];
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Admin overview</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tiles.map((t) => (
          <li key={t.label}><Link href={t.href} className="block rounded-lg border p-4 hover:border-primary"><p className="text-3xl font-bold">{t.value}</p><p className="text-sm text-muted-foreground">{t.label}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
