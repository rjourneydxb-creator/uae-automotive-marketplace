import Link from "@/components/i18n/link";
import { mainNav, site } from "@/lib/site";
import { Suspense } from "react";
import { UserNav } from "./user-nav";
import { T } from "@/components/i18n/t";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-primary">
          {site.name}
        </Link>
        <nav aria-label="Main navigation" className="hidden flex-1 items-center gap-5 text-sm md:flex">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className="text-muted-foreground hover:text-foreground">
              <T k={item.key} />
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Suspense fallback={null}><LanguageSwitcher /></Suspense>
          <UserNav />
        </div>
      </div>
    </header>
  );
}
