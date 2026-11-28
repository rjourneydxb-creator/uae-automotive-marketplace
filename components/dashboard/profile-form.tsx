"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/forms/form-field";
import { updateProfile } from "@/app/dashboard/listings/actions";

export function ProfileForm({ initial }: { initial: { full_name: string; phone: string; whatsapp: string } }) {
  const [state, action, pending] = useActionState(updateProfile, undefined);
  const fe = state?.fieldErrors;
  return (
    <form action={action} className="max-w-md space-y-4" noValidate>
      <FormField id="full_name" label="Name" error={fe?.full_name}><Input id="full_name" name="full_name" defaultValue={initial.full_name} autoComplete="name" /></FormField>
      <FormField id="phone" label="Phone" error={fe?.phone}><Input id="phone" name="phone" type="tel" defaultValue={initial.phone} autoComplete="tel" /></FormField>
      <FormField id="whatsapp" label="WhatsApp" error={fe?.whatsapp}><Input id="whatsapp" name="whatsapp" type="tel" defaultValue={initial.whatsapp} /></FormField>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="text-sm text-primary">Saved.</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}
