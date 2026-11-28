"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendEnquiry } from "@/app/[locale]/(public)/actions";
import { FormField, Honeypot } from "./form-field";
import { useT } from "@/components/i18n/use-locale";

export function EnquiryForm({ listingId, title }: { listingId: string; title: string }) {
  const [state, action, pending] = useActionState(sendEnquiry, undefined);
  const t = useT().enquiry;
  const [key] = useState(() => crypto.randomUUID());

  if (state?.ok) {
    return (
      <div role="status" className="flex gap-3 rounded-md bg-secondary p-4 text-sm">
        <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden />
        <p>{t.sent}</p>
      </div>
    );
  }
  const fe = state?.fieldErrors;
  return (
    <form action={action} className="relative space-y-3" noValidate>
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="idempotencyKey" value={key} />
      <Honeypot />
      <FormField id="enq-name" label={t.name} error={fe?.name}>
        <Input id="enq-name" name="name" autoComplete="name" required />
      </FormField>
      <FormField id="enq-phone" label={t.phone} error={fe?.phone}>
        <Input id="enq-phone" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 123 4567" />
      </FormField>
      <FormField id="enq-email" label={t.email} error={fe?.email} hint={t.contactHint}>
        <Input id="enq-email" name="email" type="email" autoComplete="email" />
      </FormField>
      <FormField id="enq-message" label={t.message} error={fe?.message}>
        <Textarea id="enq-message" name="message" defaultValue={t.defaultMessage.replace("{title}", title)} maxLength={1000} />
      </FormField>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>{pending ? t.sending : t.send}</Button>
      <p className="text-xs text-muted-foreground">{t.privacy}</p>
    </form>
  );
}
