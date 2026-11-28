"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";
import { useLocale } from "./use-locale";
import { localizePath } from "@/lib/i18n/config";

/** Drop-in replacement for next/link that keeps visitors in their chosen language. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  const localized = typeof href === "string" ? localizePath(href, locale) : href;
  return <NextLink href={localized} {...props} />;
}
