"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { SearchFilters } from "@/lib/search/filters";
import { useLocalizePath, useT } from "@/components/i18n/use-locale";

type Option = { slug: string; name: string };
type ModelOption = Option & { make: string };

export function FilterForm({
  action,
  filters,
  preset,
  makes,
  models,
  emirates,
}: {
  action: string;
  filters: SearchFilters;
  preset: SearchFilters;
  makes: Option[];
  models: ModelOption[];
  emirates: Option[];
}) {
  const t = useT();
  const e = t.enums;
  const lp = useLocalizePath();
  const [make, setMake] = useState(filters.make ?? "");
  const makeModels = models.filter((m) => m.make === make);
  const years = Array.from({ length: 2027 - 1990 }, (_, i) => 2026 - i);
  const locked = (k: keyof SearchFilters) => preset[k] !== undefined;

  return (
    <form action={lp(action)} method="get" className="space-y-4" aria-label={t.search.filterLabel}>
      {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
      <Field label={t.search.keyword} id="f-q">
        <Input id="f-q" name="q" defaultValue={filters.q} placeholder={t.search.keywordHint} />
      </Field>
      {!locked("make") && (
        <Field label={t.search.make} id="f-make">
          <Select id="f-make" name="make" value={make} onChange={(e) => setMake(e.target.value)}>
            <option value="">{t.search.anyMake}</option>
            {makes.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          </Select>
        </Field>
      )}
      {!locked("model") && (
        <Field label={t.search.model} id="f-model">
          <Select id="f-model" name="model" defaultValue={filters.model ?? ""} disabled={!make} key={make}>
            <option value="">{make ? t.search.anyModel : t.search.chooseMakeFirst}</option>
            {makeModels.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          </Select>
        </Field>
      )}
      {!locked("emirate") && (
        <Field label={t.search.emirate} id="f-emirate">
          <Select id="f-emirate" name="emirate" defaultValue={filters.emirate ?? ""}>
            <option value="">{t.search.allEmirates}</option>
            {emirates.map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
          </Select>
        </Field>
      )}
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-sm font-medium">{t.search.price}</legend>
        <Input name="price_min" inputMode="numeric" placeholder={t.search.min} defaultValue={filters.price_min} aria-label={t.search.minPrice} />
        {locked("price_max") ? (
          <Input value={preset.price_max} disabled aria-label="Maximum price" readOnly />
        ) : (
          <Input name="price_max" inputMode="numeric" placeholder={t.search.max} defaultValue={filters.price_max} aria-label="Maximum price" />
        )}
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-sm font-medium">{t.search.year}</legend>
        <Select name="year_min" defaultValue={filters.year_min ?? ""} aria-label={t.search.fromYear}>
          <option value="">{t.search.from}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
        <Select name="year_max" defaultValue={filters.year_max ?? ""} aria-label={t.search.toYear}>
          <option value="">{t.search.to}</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
      </fieldset>
      <Field label={t.search.maxKm} id="f-km">
        <Input id="f-km" name="km_max" inputMode="numeric" placeholder="e.g. 80000" defaultValue={filters.km_max} />
      </Field>
      {!locked("condition") && (
        <EnumSelect id="f-condition" label={t.search.condition} name="condition" value={filters.condition} options={e.condition} any={t.search.newOrUsed} />
      )}
      {!locked("body") && <EnumSelect id="f-body" label={t.search.body} name="body" value={filters.body} options={e.body} any={t.search.anyBody} />}
      {!locked("fuel") && <EnumSelect id="f-fuel" label={t.search.fuel} name="fuel" value={filters.fuel} options={e.fuel} any={t.search.anyFuel} />}
      <EnumSelect id="f-trans" label={t.search.transmission} name="transmission" value={filters.transmission} options={e.transmission} any={t.search.anyTransmission} />
      {!locked("spec") && <EnumSelect id="f-spec" label={t.search.spec} name="spec" value={filters.spec} options={e.spec} any={t.search.anySpec} />}
      <EnumSelect id="f-seller" label={t.search.seller} name="seller" value={filters.seller} options={e.seller} any={t.search.anySeller} />
      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">{t.search.show}</Button>
        <Button asChild variant="outline">
          <Link href={action}>{t.search.clear}</Link>
        </Button>
      </div>
    </form>
  );
}

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function EnumSelect({ id, label, name, value, options, any }: { id: string; label: string; name: string; value?: string; options: Record<string, string>; any: string }) {
  return (
    <Field label={label} id={id}>
      <Select id={id} name={name} defaultValue={value ?? ""}>
        <option value="">{any}</option>
        {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select>
    </Field>
  );
}
