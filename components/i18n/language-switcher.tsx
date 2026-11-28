"use client";

import NextLink from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Languages } from "lucide-react";
import { isLocalizable, localizePath, stripLocale } from "@/lib/i18n/config";
import { useLocale, useT } from "./use-locale";

export function LanguageSwitcher() {
  const locale = useLocale();
  const t = useT();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const english = stripLocale(pathname);
  if (!isLocalizable(english)) return null;
  const target = locale === "ar" ? english : localizePath(english, "ar");
  return (
    <NextLink
      href={search ? `${target}?${search}` : target}
      hrefLang={locale === "ar" ? "en" : "ar"}
      lang={locale === "ar" ? "en" : "ar"}
      aria-label={t.lang.switchLabel}
      className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <Languages className="size-4" aria-hidden />
      {t.lang.switchTo}
    </NextLink>
  );
}
