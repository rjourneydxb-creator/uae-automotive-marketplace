"use client";

import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { SORTS } from "@/lib/search/filters";

export function SortSelect({ value, baseHref }: { value: string; baseHref: string }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="whitespace-nowrap text-muted-foreground">Sort by</span>
      <Select
        className="w-auto"
        value={value}
        onChange={(e) => {
          const url = new URL(baseHref, window.location.origin);
          if (e.target.value === "newest") url.searchParams.delete("sort");
          else url.searchParams.set("sort", e.target.value);
          url.searchParams.delete("page");
          router.push(url.pathname + url.search);
        }}
      >
        {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select>
    </label>
  );
}
