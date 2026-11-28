"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loanSummary } from "@/lib/loan";
import { formatAed } from "@/lib/utils";

function Field({ id, label, value, onChange, min, max, step, suffix }: { id: string; label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; suffix: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-3">
        <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="flex-1 accent-[var(--primary)]" aria-label={label} />
        <div className="flex w-36 items-center gap-1">
          <Input id={id} inputMode="decimal" value={value} onChange={(e) => { const n = Number(e.target.value.replace(/[^\d.]/g, "")); if (!Number.isNaN(n)) onChange(Math.min(max, n)); }} />
          <span className="text-sm text-muted-foreground">{suffix}</span>
        </div>
      </div>
    </div>
  );
}

export function LoanCalculator({ initialPrice = 100000 }: { initialPrice?: number }) {
  const [price, setPrice] = useState(initialPrice);
  const [down, setDown] = useState(20);
  const [rate, setRate] = useState(3.5);
  const [years, setYears] = useState(5);
  const [method, setMethod] = useState<"flat" | "reducing">("flat");
  const s = loanSummary(price, down, rate, years, method);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 rounded-lg border p-5">
        <Field id="price" label="Car price" value={price} onChange={setPrice} min={10000} max={2000000} step={5000} suffix="AED" />
        <Field id="down" label="Down payment" value={down} onChange={setDown} min={0} max={80} step={1} suffix="%" />
        <Field id="rate" label="Interest rate (per year)" value={rate} onChange={setRate} min={0} max={15} step={0.05} suffix="%" />
        <Field id="years" label="Loan term" value={years} onChange={setYears} min={1} max={5} step={1} suffix="years" />
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Rate type</legend>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="radio" name="method" checked={method === "flat"} onChange={() => setMethod("flat")} />Flat rate</label>
            <label className="flex items-center gap-2"><input type="radio" name="method" checked={method === "reducing"} onChange={() => setMethod("reducing")} />Reducing balance</label>
          </div>
          <p className="text-xs text-muted-foreground">A flat rate charges interest on the full loan for the whole term, so it costs more than the same reducing-balance rate. Check which one your bank quotes.</p>
        </fieldset>
      </div>
      <div className="space-y-3 rounded-lg bg-primary p-6 text-primary-foreground lg:sticky lg:top-20 lg:self-start" aria-live="polite">
        <p className="text-sm opacity-80">Estimated monthly payment</p>
        <p className="text-4xl font-bold">{formatAed(Math.round(s.monthly))}</p>
        <dl className="space-y-1 border-t border-primary-foreground/20 pt-3 text-sm">
          <div className="flex justify-between"><dt className="opacity-80">Down payment</dt><dd>{formatAed(s.down)}</dd></div>
          <div className="flex justify-between"><dt className="opacity-80">Loan amount</dt><dd>{formatAed(s.principal)}</dd></div>
          <div className="flex justify-between"><dt className="opacity-80">Total interest</dt><dd>{formatAed(Math.round(s.totalInterest))}</dd></div>
          <div className="flex justify-between"><dt className="opacity-80">Total repaid</dt><dd>{formatAed(Math.round(s.totalPaid))}</dd></div>
        </dl>
      </div>
    </div>
  );
}
