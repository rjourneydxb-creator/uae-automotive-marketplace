"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { resolveReport, setMessageStatus, setUserRole, setUserStatus } from "@/app/admin/actions";

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ error?: string }>) => start(async () => { setError(null); const r = await fn(); if (r.error) setError(r.error); else router.refresh(); });
  return { pending, error, run };
}

export function ReportActions({ id, status }: { id: string; status: string }) {
  const { pending, error, run } = useRun();
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-2">
        {status === "open" && <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => resolveReport(id, "reviewing"))}>Mark reviewing</Button>}
        <Button size="sm" disabled={pending} onClick={() => run(() => resolveReport(id, "actioned"))}>Actioned</Button>
        <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => resolveReport(id, "dismissed"))}>Dismiss</Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function MessageStatus({ id, value }: { id: string; value: string }) {
  const { pending, error, run } = useRun();
  return (
    <div>
      <Select aria-label="Message status" className="w-auto" defaultValue={value} disabled={pending}
        onChange={(e) => { const v = e.target.value as "new" | "replied" | "closed" | "spam"; run(() => setMessageStatus(id, v)); }}>
        {["new", "replied", "closed", "spam"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
      </Select>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function UserControls({ id, role, status, canEdit }: { id: string; role: string; status: string; canEdit: boolean }) {
  const { pending, error, run } = useRun();
  if (!canEdit) return <span className="text-sm">{role}{status !== "active" ? ` · ${status}` : ""}</span>;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        <Select aria-label="Role" className="w-auto" defaultValue={role} disabled={pending} onChange={(e) => { const v = e.target.value; run(() => setUserRole(id, v)); }}>
          {["user", "dealer_owner", "dealer_staff", "moderator", "admin"].map((r) => <option key={r} value={r}>{r}</option>)}
        </Select>
        <Button size="sm" variant="outline" disabled={pending} className={status === "active" ? "text-destructive" : undefined}
          onClick={() => run(() => setUserStatus(id, status === "active" ? "suspended" : "active"))}>
          {status === "active" ? "Suspend" : "Reactivate"}
        </Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
