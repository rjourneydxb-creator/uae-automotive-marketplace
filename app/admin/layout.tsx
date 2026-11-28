import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const NAV = [
  { href: "/admin/", label: "Overview" },
  { href: "/admin/listings/", label: "Listings" },
  { href: "/admin/dealers/", label: "Dealers" },
  { href: "/admin/reports/", label: "Reports" },
  { href: "/admin/messages/", label: "Contact messages" },
  { href: "/admin/users/", label: "Users" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireStaff();
  return (
    <>
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 md:grid-cols-[200px_1fr]">
        <nav aria-label="Admin" className="md:sticky md:top-20 md:self-start">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Admin</p>
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="block whitespace-nowrap rounded-md px-3 py-2 text-sm hover:bg-muted">{n.label}</Link></li>)}
            <li><Link href="/dashboard/" className="block whitespace-nowrap rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted">My account</Link></li>
          </ul>
        </nav>
        <main className="min-w-0">
          {!process.env.SUPABASE_SERVICE_ROLE_KEY && (
            <p role="alert" className="mb-6 rounded-md bg-amber-50 p-3 text-sm text-amber-900">SUPABASE_SERVICE_ROLE_KEY is not set on this deployment, so approve, reject and other admin actions are disabled.</p>
          )}
          {children}
        </main>
      </div>
    </>
  );
}
