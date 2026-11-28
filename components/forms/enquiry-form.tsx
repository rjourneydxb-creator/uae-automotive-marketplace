"use client";

import { useActionState, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendEnquiry } from "@/app/[locale]/(public)/actions";
import { FormField, Honeypot } from "./form-field";

export function EnquiryForm({ listingId, title }: { listingId: string; title: string }) {
  const [state, action, pending] = useActionState(sendEnquiry, undefined);
  const [key] = useState(() => crypto.randomUUID());

  if (state?.ok) {
    return (
      <div role="status" className="flex gap-3 rounded-md bg-secondary p-4 text-sm">
        <CheckCircle2 className="size-5 shrink-0 text-primary" aria-hidden />
        <p>Your message was sent. The seller will get back to you by phone or email.</p>
      </div>
    );
  }
  const fe = state?.fieldErrors;
  return (
    <form action={action} className="relative space-y-3" noValidate>
      <input type="hidden" name="listingId" value={listingId} />
      <input type="hidden" name="idempotencyKey" value={key} />
      <Honeypot />
      <FormField id="enq-name" label="Your name" error={fe?.name}>
        <Input id="enq-name" name="name" autoComplete="name" required />
      </FormField>
      <FormField id="enq-phone" label="Phone" error={fe?.phone}>
        <Input id="enq-phone" name="phone" type="tel" autoComplete="tel" placeholder="+971 50 123 4567" />
      </FormField>
      <FormField id="enq-email" label="Email" error={fe?.email} hint="Add a phone number, an email, or both.">
        <Input id="enq-email" name="email" type="email" autoComplete="email" />
      </FormField>
      <FormField id="enq-message" label="Message" error={fe?.message}>
        <Textarea id="enq-message" name="message" defaultValue={`Hi, is the ${title} still available?`} maxLength={1000} />
      </FormField>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Sending…" : "Send message"}</Button>
      <p className="text-xs text-muted-foreground">Your details go only to this seller.</p>
    </form>
  );
}
