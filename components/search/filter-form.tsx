"use client";

import { useState } from "react";
import Link from "@/components/i18n/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { BODY_TYPES, FUEL_TYPES, REGIONAL_SPECS, TRANSMISSIONS, type SearchFilters } from "@/lib/search/filters";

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
  const [make, setMake] = useState(filters.make ?? "");
  const makeModels = models.filter((m) => m.make === make);
  const years = Array.from({ length: 2027 - 1990 }, (_, i) => 2026 - i);
  const locked = (k: keyof SearchFilters) => preset[k] !== undefined;

  return (
    <form action={action} method="get" className="space-y-4" aria-label="Filter cars">
      {filters.sort && <input type="hidden" name="sort" value={filters.sort} />}
      <Field label="Keyword" id="f-q">
        <Input id="f-q" name="q" defaultValue={filters.q} placeholder="e.g. LC300, VXR, sunroof" />
      </Field>
      {!locked("make") && (
        <Field label="Make" id="f-make">
          <Select id="f-make" name="make" value={make} onChange={(e) => setMake(e.target.value)}>
            <option value="">Any make</option>
            {makes.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          </Select>
        </Field>
      )}
      {!locked("model") && (
        <Field label="Model" id="f-model">
          <Select id="f-model" name="model" defaultValue={filters.model ?? ""} disabled={!make} key={make}>
            <option value="">{make ? "Any model" : "Choose a make first"}</option>
            {makeModels.map((m) => <option key={m.slug} value={m.slug}>{m.name}</option>)}
          </Select>
        </Field>
      )}
      {!locked("emirate") && (
        <Field label="Emirate" id="f-emirate">
          <Select id="f-emirate" name="emirate" defaultValue={filters.emirate ?? ""}>
            <option value="">All emirates</option>
            {emirates.map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
          </Select>
        </Field>
      )}
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-sm font-medium">Price (AED)</legend>
        <Input name="price_min" inputMode="numeric" placeholder="Min" defaultValue={filters.price_min} aria-label="Minimum price" />
        {locked("price_max") ? (
          <Input value={preset.price_max} disabled aria-label="Maximum price" readOnly />
        ) : (
          <Input name="price_max" inputMode="numeric" placeholder="Max" defaultValue={filters.price_max} aria-label="Maximum price" />
        )}
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-sm font-medium">Year</legend>
        <Select name="year_min" defaultValue={filters.year_min ?? ""} aria-label="From year">
          <option value="">From</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
        <Select name="year_max" defaultValue={filters.year_max ?? ""} aria-label="To year">
          <option value="">To</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </Select>
      </fieldset>
      <Field label="Max mileage (km)" id="f-km">
        <Input id="f-km" name="km_max" inputMode="numeric" placeholder="e.g. 80000" defaultValue={filters.km_max} />
      </Field>
      {!locked("condition") && (
        <EnumSelect id="f-condition" label="Condition" name="condition" value={filters.condition} options={{ used: "Used", new: "New" }} any="New or used" />
      )}
      {!locked("body") && <EnumSelect id="f-body" label="Body type" name="body" value={filters.body} options={BODY_TYPES} any="Any body type" />}
      {!locked("fuel") && <EnumSelect id="f-fuel" label="Fuel" name="fuel" value={filters.fuel} options={FUEL_TYPES} any="Any fuel" />}
      <EnumSelect id="f-trans" label="Transmission" name="transmission" value={filters.transmission} options={TRANSMISSIONS} any="Any transmission" />
      {!locked("spec") && <EnumSelect id="f-spec" label="Regional spec" name="spec" value={filters.spec} options={REGIONAL_SPECS} any="Any spec" />}
      <EnumSelect id="f-seller" label="Seller" name="seller" value={filters.seller} options={{ private: "Private seller", dealer: "Dealer" }} any="Any seller" />
      <div className="flex gap-2 pt-2">
        <Button type="submit" className="flex-1">Show cars</Button>
        <Button asChild variant="outline">
          <Link href={action}>Clear</Link>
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
