"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { FormField } from "@/components/forms/form-field";
import { createClient } from "@/lib/supabase/client";
import type { ActionState } from "@/lib/validation/enquiry";

type Values = Partial<Record<string, string | number | null>>;

function FileUpload({ label, bucket, userId, prefix, accept, value, onChange, error, hint }: {
  label: string; bucket: string; userId: string; prefix: string; accept: string; value: string; onChange: (p: string) => void; error?: string[]; hint?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 10_000_000) { setMsg("The file must be under 10 MB."); return; }
    setBusy(true); setMsg(null);
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${userId}/${prefix}-${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await createClient().storage.from(bucket).upload(path, file, { contentType: file.type });
    setBusy(false);
    if (upErr) { setMsg("Upload failed. Use a PDF, JPG or PNG under 10 MB."); return; }
    onChange(path);
  }
  const id = `file-${prefix}`;
  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted">
          <Upload className="size-4" aria-hidden />{busy ? "Uploading…" : value ? "Replace file" : "Choose file"}
        </label>
        <input id={id} type="file" accept={accept} className="sr-only" onChange={(e) => upload(e.target.files?.[0])} disabled={busy} />
        {value && <span className="flex items-center gap-1 text-sm text-primary"><CheckCircle2 className="size-4" aria-hidden />Uploaded</span>}
      </div>
      {msg && <p className="text-sm text-destructive">{msg}</p>}
    </FormField>
  );
}

export function DealerForm({ action, initial, userId, emirates, submitLabel }: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  initial: Values;
  userId: string;
  emirates: { id: number; name: string }[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [licence, setLicence] = useState(String(initial.licence_doc_path ?? ""));
  const [logo, setLogo] = useState(String(initial.logo_path ?? ""));
  const fe = state?.fieldErrors ?? {};
  const v = (k: string) => (initial[k] === null || initial[k] === undefined ? "" : String(initial[k]));

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <input type="hidden" name="licence_doc_path" value={licence} />
      <input type="hidden" name="logo_path" value={logo} />
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Business</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="business_name" label="Business name" error={fe.business_name}><Input id="business_name" name="business_name" defaultValue={v("business_name")} /></FormField>
          <FormField id="location_id" label="Emirate" error={fe.location_id}>
            <Select id="location_id" name="location_id" defaultValue={v("location_id")}>
              <option value="">Choose the emirate</option>
              {emirates.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </Select>
          </FormField>
        </div>
        <FormField id="address" label="Showroom address" error={fe.address}><Input id="address" name="address" defaultValue={v("address")} placeholder="e.g. Showroom 12, Al Aweer Auto Market" /></FormField>
        <FormField id="description" label="About the dealership" error={fe.description}><Textarea id="description" name="description" rows={4} defaultValue={v("description")} maxLength={2000} /></FormField>
        <FileUpload label="Logo (optional)" bucket="avatars" userId={userId} prefix="dealer-logo" accept="image/jpeg,image/png,image/webp" value={logo} onChange={setLogo} error={fe.logo_path} hint="Square image, at least 200 × 200 px. Max 2 MB." />
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Contact</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="phone" label="Phone" error={fe.phone}><Input id="phone" name="phone" type="tel" defaultValue={v("phone")} /></FormField>
          <FormField id="whatsapp" label="WhatsApp (optional)" error={fe.whatsapp}><Input id="whatsapp" name="whatsapp" type="tel" defaultValue={v("whatsapp")} /></FormField>
          <FormField id="email" label="Email (optional)" error={fe.email}><Input id="email" name="email" type="email" defaultValue={v("email")} /></FormField>
          <FormField id="website" label="Website (optional)" error={fe.website}><Input id="website" name="website" type="url" defaultValue={v("website")} placeholder="https://" /></FormField>
        </div>
      </section>
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Trade licence</h2>
        <p className="text-sm text-muted-foreground">We check every dealer&apos;s licence before showing the verified badge. Your licence file is private and only our team can see it.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="trade_licence_no" label="Licence number" error={fe.trade_licence_no}><Input id="trade_licence_no" name="trade_licence_no" defaultValue={v("trade_licence_no")} /></FormField>
          <FormField id="trade_licence_expiry" label="Expiry date" error={fe.trade_licence_expiry}><Input id="trade_licence_expiry" name="trade_licence_expiry" type="date" defaultValue={v("trade_licence_expiry")} /></FormField>
        </div>
        <FileUpload label="Licence copy" bucket="dealer-documents" userId={userId} prefix="licence" accept="application/pdf,image/jpeg,image/png" value={licence} onChange={setLicence} error={fe.licence_doc_path} />
      </section>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-primary">Saved.</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
    </form>
  );
}
