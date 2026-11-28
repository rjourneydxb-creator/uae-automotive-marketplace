"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useLocalizePath, useT } from "@/components/i18n/use-locale";

type Option = { slug: string; name: string };

export function HeroSearch({ makes, models, emirates }: { makes: Option[]; models: (Option & { make: string })[]; emirates: Option[] }) {
  const [make, setMake] = useState("");
  const t = useT();
  const lp = useLocalizePath();
  return (
    <form action={lp("/cars-for-sale/")} method="get" className="grid gap-2 rounded-lg bg-background p-3 text-foreground shadow-lg sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]" aria-label={t.search.label}>
      <Select name="make" value={make} onChange={(e) => setMake(e.target.value)} aria-label={t.search.make}>
        <option value="">{t.search.anyMake}</option>
        {makes.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
      </Select>
      <Select name="model" key={make} disabled={!make} defaultValue="" aria-label={t.search.model}>
        <option value="">{make ? t.search.anyModel : t.search.model}</option>
        {models.filter((m) => m.make === make).map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
      </Select>
      <Select name="emirate" defaultValue="" aria-label={t.search.emirate}>
        <option value="">{t.search.allEmirates}</option>
        {emirates.map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
      </Select>
      <Select name="price_max" defaultValue="" aria-label={t.search.maxPrice}>
        <option value="">{t.search.anyPrice}</option>
        {[30000, 50000, 75000, 100000, 150000, 250000, 500000].map((p) => <option key={p} value={p}>{t.search.upTo} {p.toLocaleString("en-AE")}</option>)}
      </Select>
      <Button type="submit" className="sm:col-span-2 lg:col-span-1"><Search className="size-4" aria-hidden />{t.search.search}</Button>
    </form>
  );
}
