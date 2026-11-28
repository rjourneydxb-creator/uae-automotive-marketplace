"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/app/[locale]/(public)/actions";
import { FormField, Honeypot } from "./form-field";

export function ContactForm() {
  const [state, action, pending] = useActionState(sendContactMessage, undefined);
  if (state?.ok) return <p role="status" className="rounded-md bg-secondary p-4 text-sm">Thanks, we got your message and will reply by email.</p>;
  const fe = state?.fieldErrors;
  return (
    <form action={action} className="relative space-y-4" noValidate>
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="c-name" label="Name" error={fe?.name}><Input id="c-name" name="name" autoComplete="name" /></FormField>
        <FormField id="c-email" label="Email" error={fe?.email}><Input id="c-email" name="email" type="email" autoComplete="email" /></FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="c-phone" label="Phone (optional)" error={fe?.phone}><Input id="c-phone" name="phone" type="tel" autoComplete="tel" /></FormField>
        <FormField id="c-subject" label="Subject (optional)" error={fe?.subject}><Input id="c-subject" name="subject" /></FormField>
      </div>
      <FormField id="c-message" label="Message" error={fe?.message}><Textarea id="c-message" name="message" rows={6} /></FormField>
      {state?.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
