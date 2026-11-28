import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { signOut } from "@/app/(auth)/actions";

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = await createClient();
  const [live, review, leads, saved] = await Promise.all([
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "published"),
    supabase.from("listings").select("id", { count: "exact", head: true }).eq("seller_id", user.id).in("status", ["pending_review", "rejected", "draft"]),
    supabase.from("leads").select("id", { count: "exact", head: true }).eq("seller_id", user.id).eq("status", "new"),
    supabase.from("saved_listings").select("listing_id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);
  const name = user.profile?.full_name || user.email;
  const stats = [
    { label: "Live listings", value: live.count ?? 0, href: "/dashboard/listings/" },
    { label: "Drafts and in review", value: review.count ?? 0, href: "/dashboard/listings/" },
    { label: "New enquiries", value: leads.count ?? 0, href: "/dashboard/enquiries/" },
    { label: "Saved cars", value: saved.count ?? 0, href: "/dashboard/saved/" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Welcome, {name}</h1>
        <div className="flex gap-2">
          <Button asChild><Link href="/dashboard/listings/new/"><Plus className="size-4" aria-hidden />Sell a car</Link></Button>
          <form action={signOut}><Button variant="outline" type="submit">Log out</Button></form>
        </div>
      </div>
      {user.profile?.status === "suspended" && (
        <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-900">Your account is suspended, so you can&apos;t post or edit listings. <Link href="/contact-us/" className="underline">Contact us</Link> if you think this is a mistake.</p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="block rounded-lg border p-4 hover:border-primary">
              <p className="text-3xl font-bold">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
