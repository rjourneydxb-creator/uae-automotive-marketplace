"use client";

import { useT } from "./use-locale";
import type { Dict } from "@/lib/i18n/dictionaries";

type FlatKeys<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : FlatKeys<T[K], `${P}${K}.`>;
}[keyof T & string];
export type DictKey = FlatKeys<Dict>;

export function translate(d: Dict, key: DictKey): string {
  return key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], d) as string;
}

/** Renders a translated string, usable from server components: <T k="nav.buy" />. */
export function T({ k }: { k: DictKey }) {
  return <>{translate(useT(), k)}</>;
}
