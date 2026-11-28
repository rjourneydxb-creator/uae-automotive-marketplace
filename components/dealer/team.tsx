"use client";

import { useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { FormField } from "@/components/forms/form-field";
import { inviteMember, removeMember, setMemberRole } from "@/app/dealer-dashboard/actions";

export function InviteForm() {
  const [state, action, pending] = useActionState(inviteMember, undefined);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3" noValidate>
      <div className="min-w-60 flex-1"><FormField id="invite-email" label="Email" error={state?.fieldErrors?.email}><Input id="invite-email" name="email" type="email" placeholder="colleague@dealership.ae" /></FormField></div>
      <FormField id="invite-role" label="Role">
        <Select id="invite-role" name="staff_role" defaultValue="sales" className="w-auto"><option value="sales">Sales</option><option value="manager">Manager</option></Select>
      </FormField>
      <Button type="submit" disabled={pending}>{pending ? "Inviting…" : "Invite"}</Button>
      {state?.error && <p role="alert" className="w-full text-sm text-destructive">{state.error}</p>}
      {state?.ok && <p role="status" className="w-full text-sm text-primary">Invitation saved. Ask them to sign up or log in with that email, then open the dealer dashboard.</p>}
    </form>
  );
}

export function MemberControls({ id, role }: { id: string; role: "manager" | "sales" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select aria-label="Role" className="w-auto" defaultValue={role} disabled={pending}
        onChange={(e) => { const v = e.target.value as "manager" | "sales"; start(async () => { await setMemberRole(id, v); router.refresh(); }); }}>
        <option value="sales">Sales</option><option value="manager">Manager</option>
      </Select>
      <Button size="sm" variant="ghost" className="text-destructive" disabled={pending} onClick={() => start(async () => { await removeMember(id); router.refresh(); })}>Remove</Button>
    </div>
  );
}
