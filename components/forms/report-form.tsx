"use client";

import { useActionState, useState } from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { reportListing } from "@/app/[locale]/(public)/actions";
import { REPORT_REASONS } from "@/lib/validation/listing";
import { FormField, Honeypot } from "./form-field";

export function ReportForm({ listingId }: { listingId: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(reportListing, undefined);
  if (state?.ok) return <p role="status" className="px-1 text-xs text-muted-foreground">Thanks. Our team will look at this listing.</p>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1 px-1 text-xs text-muted-foreground underline">
        <Flag className="size-3" aria-hidden />Report this listing
      </button>
    );
  }
  return (
    <form action={action} className="relative space-y-3 rounded-lg border p-4" noValidate>
      <input type="hidden" name="listingId" value={listingId} />
      <Honeypot />
      <FormField id="report-reason" label="What's wrong?" error={state?.fieldErrors?.reason}>
        <Select id="report-reason" name="reason" defaultValue="">
          <option value="" disabled>Choose a reason</option>
          {Object.entries(REPORT_REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </Select>
      </FormField>
      <FormField id="report-details" label="Details (optional)" error={state?.fieldErrors?.details}>
        <Textarea id="report-details" name="details" rows={3} maxLength={1000} />
      </FormField>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>{pending ? "Sending…" : "Send report"}</Button>
        <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </form>
  );
}
