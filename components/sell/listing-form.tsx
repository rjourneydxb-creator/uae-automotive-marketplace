"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { saveListing } from "@/app/dashboard/listings/actions";
import { BODY_TYPES, FUEL_TYPES, REGIONAL_SPECS, TRANSMISSIONS } from "@/lib/search/filters";
import { cn } from "@/lib/utils";
import { SellSteps } from "./sell-steps";

type Ref = { id: number; name: string };
export type ListingFormValues = { id?: string; features?: number[]; [key: string]: string | number | boolean | null | undefined | number[] };

const STEP_FIELDS: string[][] = [
  ["make_id", "model_id", "trim", "year", "condition", "mileage_km"],
  ["body_type", "fuel", "transmission", "regional_spec", "exterior_colour", "interior_colour", "doors", "seats", "cylinders", "engine_litres", "horsepower", "price_aed", "description"],
  ["location_id", "contact_name", "contact_phone", "contact_whatsapp"],
];

const tri = (v: unknown) => (v === true ? "yes" : v === false ? "no" : "");
const val = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export function ListingForm({
  initial,
  makes,
  models,
  emirates,
  areas,
  features,
}: {
  initial: ListingFormValues;
  makes: Ref[];
  models: (Ref & { make_id: number })[];
  emirates: Ref[];
  areas: (Ref & { parent_id: number })[];
  features: (Ref & { category: string })[];
}) {
  const [state, action, pending] = useActionState(saveListing, undefined);
  const [step, setStep] = useState(0);
  const [makeId, setMakeId] = useState(val(initial.make_id));
  const [condition, setCondition] = useState(val(initial.condition) || "used");
  const fe = state?.fieldErrors ?? {};
  const err = (k: string) => fe[k];

  // Jump to the first step with an error after a failed save.
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state);
    const errs = state?.fieldErrors ?? {};
    const first = STEP_FIELDS.findIndex((fields) => fields.some((f) => errs[f]));
    if (first >= 0) setStep(first);
  }

  const featureGroups = useMemo(() => {
    const g = new Map<string, (Ref & { category: string })[]>();
    for (const f of features) g.set(f.category, [...(g.get(f.category) ?? []), f]);
    return [...g.entries()];
  }, [features]);
  const chosen = new Set(initial.features ?? []);

  return (
    <form action={action} className="space-y-6" noValidate>
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      {!initial.id && typeof initial.dealer_id === "string" && <input type="hidden" name="dealer_id" value={initial.dealer_id} />}
      <SellSteps current={step} onSelect={(i) => i <= 2 && setStep(i)} />

      <section hidden={step !== 0} className="space-y-4" aria-label="Your car">
        <h2 className="text-xl font-semibold">Your car</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="make_id" label="Make" error={err("make_id")}>
            <Select id="make_id" name="make_id" value={makeId} onChange={(e) => setMakeId(e.target.value)}>
              <option value="">Choose a make</option>
              {makes.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </FormField>
          <FormField id="model_id" label="Model" error={err("model_id")}>
            <Select id="model_id" name="model_id" key={makeId} defaultValue={String(initial.make_id) === makeId ? val(initial.model_id) : ""} disabled={!makeId}>
              <option value="">{makeId ? "Choose a model" : "Choose a make first"}</option>
              {models.filter((m) => String(m.make_id) === makeId).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          </FormField>
          <FormField id="trim" label="Trim or version (optional)" error={err("trim")} hint="e.g. VXR, GXR, AMG Line">
            <Input id="trim" name="trim" defaultValue={val(initial.trim)} maxLength={60} />
          </FormField>
          <FormField id="year" label="Year" error={err("year")}>
            <Input id="year" name="year" inputMode="numeric" defaultValue={val(initial.year)} placeholder="e.g. 2021" />
          </FormField>
          <FormField id="condition" label="Condition" error={err("condition")}>
            <Select id="condition" name="condition" value={condition} onChange={(e) => setCondition(e.target.value)}>
              <option value="used">Used</option>
              <option value="new">New</option>
            </Select>
          </FormField>
          <FormField id="mileage_km" label="Mileage (km)" error={err("mileage_km")}>
            <Input id="mileage_km" name="mileage_km" inputMode="numeric" defaultValue={val(initial.mileage_km ?? (condition === "new" ? 0 : ""))} />
          </FormField>
        </div>
      </section>

      <section hidden={step !== 1} className="space-y-4" aria-label="Details and price">
        <h2 className="text-xl font-semibold">Details and price</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <EnumField id="body_type" label="Body type" options={BODY_TYPES} value={val(initial.body_type)} error={err("body_type")} />
          <EnumField id="fuel" label="Fuel" options={FUEL_TYPES} value={val(initial.fuel)} error={err("fuel")} />
          <EnumField id="transmission" label="Transmission" options={TRANSMISSIONS} value={val(initial.transmission)} error={err("transmission")} />
          <EnumField id="regional_spec" label="Regional spec" options={REGIONAL_SPECS} value={val(initial.regional_spec)} error={err("regional_spec")} />
          <TextField id="exterior_colour" label="Exterior colour" value={initial.exterior_colour} error={err("exterior_colour")} />
          <TextField id="interior_colour" label="Interior colour" value={initial.interior_colour} error={err("interior_colour")} />
          <TextField id="engine_litres" label="Engine size (litres)" value={initial.engine_litres} error={err("engine_litres")} numeric placeholder="e.g. 3.5" />
          <TextField id="cylinders" label="Cylinders" value={initial.cylinders} error={err("cylinders")} numeric />
          <TextField id="horsepower" label="Horsepower" value={initial.horsepower} error={err("horsepower")} numeric />
          <TextField id="doors" label="Doors" value={initial.doors} error={err("doors")} numeric />
          <TextField id="seats" label="Seats" value={initial.seats} error={err("seats")} numeric />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <TriField id="warranty" label="Under warranty?" value={tri(initial.warranty)} />
          <TriField id="service_history" label="Full service history?" value={tri(initial.service_history)} />
          <TriField id="accident_free" label="Accident free?" value={tri(initial.accident_free)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="price_aed" label="Price (AED)" error={err("price_aed")}>
            <Input id="price_aed" name="price_aed" inputMode="numeric" defaultValue={val(initial.price_aed)} placeholder="e.g. 85000" />
          </FormField>
          <label className="flex items-center gap-2 self-end pb-2 text-sm">
            <input type="checkbox" name="price_negotiable" defaultChecked={Boolean(initial.price_negotiable)} className="size-4" />
            Price is negotiable
          </label>
        </div>
        <FormField id="description" label="Description" error={err("description")} hint="Condition, service history, extras, reason for selling. No phone numbers or links here.">
          <Textarea id="description" name="description" rows={6} defaultValue={val(initial.description)} maxLength={4000} />
        </FormField>
        <fieldset>
          <legend className="text-sm font-medium">Features</legend>
          <div className="mt-2 space-y-4">
            {featureGroups.map(([cat, list]) => (
              <div key={cat}>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{cat}</p>
                <div className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-3">
                  {list.map((f) => (
                    <label key={f.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="features" value={f.id} defaultChecked={chosen.has(f.id)} className="size-4" />
                      {f.name}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      </section>

      <section hidden={step !== 2} className="space-y-4" aria-label="Contact and location">
        <h2 className="text-xl font-semibold">Contact and location</h2>
        <FormField id="location_id" label="Where is the car?" error={err("location_id")}>
          <Select id="location_id" name="location_id" defaultValue={val(initial.location_id)}>
            <option value="">Choose a location</option>
            {emirates.map((e) => (
              <optgroup key={e.id} label={e.name}>
                <option value={e.id}>{e.name} (any area)</option>
                {areas.filter((a) => a.parent_id === e.id).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </optgroup>
            ))}
          </Select>
        </FormField>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField id="contact_name" label="Name shown to buyers" value={initial.contact_name} error={err("contact_name")} />
          <TextField id="contact_phone" label="Phone" value={initial.contact_phone} error={err("contact_phone")} placeholder="+971 50 123 4567" type="tel" />
          <TextField id="contact_whatsapp" label="WhatsApp" value={initial.contact_whatsapp} error={err("contact_whatsapp")} placeholder="+971 50 123 4567" type="tel" />
        </div>
        <p className="text-sm text-muted-foreground">Buyers can also message you through the site. You&apos;ll see their enquiries in your dashboard.</p>
      </section>

      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}

      <div className="flex flex-wrap justify-between gap-2 border-t pt-4">
        <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))} className={cn(step === 0 && "invisible")}>Back</Button>
        {step < 2 ? (
          <Button type="button" onClick={() => setStep((s) => s + 1)}>Next</Button>
        ) : (
          <Button type="submit" disabled={pending}>{pending ? "Saving…" : initial.id ? "Save changes" : "Save and add photos"}</Button>
        )}
      </div>
    </form>
  );
}

function EnumField({ id, label, options, value, error }: { id: string; label: string; options: Record<string, string>; value: string; error?: string[] }) {
  return (
    <FormField id={id} label={label} error={error}>
      <Select id={id} name={id} defaultValue={value}>
        <option value="">Not specified</option>
        {Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </Select>
    </FormField>
  );
}

function TriField({ id, label, value }: { id: string; label: string; value: string }) {
  return (
    <FormField id={id} label={label}>
      <Select id={id} name={id} defaultValue={value}>
        <option value="">Not specified</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </Select>
    </FormField>
  );
}

function TextField({ id, label, value, error, numeric, placeholder, type }: { id: string; label: string; value: unknown; error?: string[]; numeric?: boolean; placeholder?: string; type?: string }) {
  return (
    <FormField id={id} label={label} error={error}>
      <Input id={id} name={id} type={type} inputMode={numeric ? "decimal" : undefined} defaultValue={val(value)} placeholder={placeholder} />
    </FormField>
  );
}
