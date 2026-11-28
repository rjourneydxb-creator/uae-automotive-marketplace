"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { SORTS } from "@/lib/search/filters";
import { useLocalizePath, useT } from "@/components/i18n/use-locale";

export function SortSelect({ value, baseHref }: { value: string; baseHref: string }) {
  const router = useRouter();
  const t = useT();
  const lp = useLocalizePath();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap text-muted-foreground">{t.search.sortBy}</span>
      <Select
        className="w-auto"
        value={value}
        onChange={(e) => {
          const url = new URL(baseHref, window.location.origin);
          if (e.target.value === "newest") url.searchParams.delete("sort");
          else url.searchParams.set("sort", e.target.value);
          url.searchParams.delete("page");
          router.push(lp(url.pathname) + url.search);
        }}
      >
        {Object.keys(SORTS).map((k) => <option key={k} value={k}>{t.enums.sort[k as keyof typeof SORTS]}</option>)}
      </Select>
    </label>
  );
}
