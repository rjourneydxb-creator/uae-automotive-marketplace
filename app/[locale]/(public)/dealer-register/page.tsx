import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { redirect } from "next/navigation";
import { BadgeCheck, LayoutDashboard, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getMyDealer } from "@/lib/data/dealers";
import { getEmirates } from "@/lib/data/reference";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { DealerForm } from "@/components/dealer/dealer-form";
import { Button } from "@/components/ui/button";
import { registerDealer } from "@/app/dealer-dashboard/actions";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Register Your Car Dealership",
  description: `List your dealership's stock on ${site.name}. Free dealer profile, stock dashboard, lead inbox and a verified badge.`,
  alternates: { canonical: "/dealer-register/" },
};

export default async function DealerRegisterPage() {
  const user = await getCurrentUser();
  if (user && (await getMyDealer())) redirect("/dealer-dashboard/");
  const emirates = user ? await getEmirates() : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Dealer sign-up", href: "/dealer-register/" }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Register your dealership</h1>
      <p className="mt-2 text-muted-foreground">Get a dealer profile, manage your stock and team in one place, and receive enquiries straight to your lead inbox.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: BadgeCheck, t: "Verified badge", d: "Shown once we've checked your trade licence." },
          { icon: LayoutDashboard, t: "Stock dashboard", d: "Add, pause and mark cars sold in seconds." },
          { icon: Users, t: "Your team", d: "Invite sales staff and share one lead inbox." },
        ].map(({ icon: Icon, t, d }) => (
          <li key={t} className="rounded-lg border p-4"><Icon className="size-5 text-primary" aria-hidden /><p className="mt-2 font-semibold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></li>
        ))}
      </ul>
      <div className="mt-8 rounded-lg border p-6">
        {user ? (
          <DealerForm action={registerDealer} initial={{ phone: user.profile?.phone ?? "" }} userId={user.id} emirates={emirates.map(({ id, name }) => ({ id, name }))} submitLabel="Submit for verification" />
        ) : (
          <div className="text-center">
            <p className="font-medium">Log in or create a free account to register your dealership.</p>
            <div className="mt-4 flex justify-center gap-2">
              <Button asChild><Link href="/register/">Create account</Link></Button>
              <Button asChild variant="outline"><Link href="/login/?next=/dealer-register/">Log in</Link></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
