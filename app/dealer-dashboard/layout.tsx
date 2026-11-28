import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/session";
import { getMyDealer } from "@/lib/data/dealers";

export const metadata: Metadata = { title: "Dealer dashboard", robots: { index: false, follow: false } };

const NAV = [
  { href: "/dealer-dashboard/", label: "Overview" },
  { href: "/dealer-dashboard/inventory/", label: "Inventory" },
  { href: "/dealer-dashboard/leads/", label: "Leads" },
  { href: "/dealer-dashboard/team/", label: "Team" },
  { href: "/dealer-dashboard/profile/", label: "Dealer profile" },
];

const VERIFICATION_NOTE: Record<string, string> = {
  submitted: "Your trade licence is with our team for checking. You can add cars now; the verified badge appears once approved.",
  in_review: "Your trade licence is being checked.",
  unverified: "Add your trade licence in the dealer profile to get verified.",
};

export default async function DealerLayout({ children }: LayoutProps<"/dealer-dashboard">) {
  await requireUser("/dealer-dashboard/");
  const mine = await getMyDealer();
  if (!mine) redirect("/dealer-register/");
  const { dealer } = mine;

  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 md:grid-cols-[220px_1fr]">
        <nav aria-label="Dealer" className="md:sticky md:top-20 md:self-start">
          <p className="mb-2 flex items-center gap-1 px-3 font-semibold">
            {dealer.business_name}
            {dealer.verification_status === "verified" && <BadgeCheck className="size-4 text-primary" aria-label="Verified" />}
          </p>
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-muted">{n.label}</Link></li>)}
            <li><Link href="/dashboard/" className="block whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted">My account</Link></li>
          </ul>
        </nav>
        <main className="min-w-0 space-y-6">
          {dealer.verification_status === "rejected" && (
            <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-900">
              <strong>Verification needs changes:</strong> {dealer.rejection_reason ?? "Please check your licence details."} Update your <Link href="/dealer-dashboard/profile/" className="underline">dealer profile</Link> to resubmit.
            </p>
          )}
          {VERIFICATION_NOTE[dealer.verification_status] && <p className="rounded-md bg-amber-50 p-3 text-sm text-amber-900">{VERIFICATION_NOTE[dealer.verification_status]}</p>}
          {children}
        </main>
      </div>
    </>
  );
}
