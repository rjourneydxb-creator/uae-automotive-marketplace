"use client";

import { useT } from "./use-locale";

/** Name, heading or intro of a fixed category page in the visitor's language. */
export function CategoryText({ path, field, fallback }: { path: string; field: "name" | "h1" | "intro"; fallback: string }) {
  const entry = useT().categories[path];
  return <>{entry?.[field] ?? fallback}</>;
}
