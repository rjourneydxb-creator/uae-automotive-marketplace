import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/auth/session";
import { getMyDealer } from "@/lib/data/dealers";

export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };

const NAV = [
  { href: "/dashboard/", label: "Overview" },
  { href: "/dashboard/listings/", label: "My listings" },
  { href: "/dashboard/enquiries/", label: "Enquiries" },
  { href: "/dashboard/saved/", label: "Saved cars" },
  { href: "/dashboard/searches/", label: "Saved searches" },
  { href: "/dashboard/profile/", label: "Profile" },
];

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const user = await requireUser();
  const isStaff = user.profile?.role === "admin" || user.profile?.role === "moderator";
  const dealer = await getMyDealer();
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 md:grid-cols-[200px_1fr]">
        <nav aria-label="Account" className="md:sticky md:top-20 md:self-start">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {NAV.map((n) => (
              <li key={n.href}><Link href={n.href} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-muted">{n.label}</Link></li>
            ))}
            <li>
              <Link href={dealer ? "/dealer-dashboard/" : "/dealer-register/"} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted">
                {dealer ? "Dealer dashboard" : "Become a dealer"}
              </Link>
            </li>
            {isStaff && <li><Link href="/admin/" className="block whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-primary hover:bg-muted">Admin</Link></li>}
          </ul>
        </nav>
        <main className="min-w-0">{children}</main>
      </div>
    </>
  );
}
