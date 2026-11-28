"use client";

import { useParams } from "next/navigation";
import { DEFAULT_LOCALE, isLocale, localizePath, type Locale } from "@/lib/i18n/config";
import { dictionaries, type Dict } from "@/lib/i18n/dictionaries";

export function useLocale(): Locale {
  const params = useParams<{ locale?: string }>();
  return isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE;
}

export function useT(): Dict {
  return dictionaries[useLocale()];
}

export function useLocalizePath() {
  const locale = useLocale();
  return (href: string) => localizePath(href, locale);
}
