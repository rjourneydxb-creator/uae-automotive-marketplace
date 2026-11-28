"use client";

import { useT } from "./use-locale";
import type { Dict } from "@/lib/i18n/dictionaries";

/** Label for a stored option value (body type, fuel, spec…) in the visitor's language. */
export function EnumText({ group, value }: { group: keyof Dict["enums"]; value: string | null | undefined }) {
  const labels = useT().enums[group] as Record<string, string>;
  if (!value) return null;
  return <>{labels[value] ?? value}</>;
}
