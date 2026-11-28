"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { rejectDealer, verifyDealer } from "@/app/admin/actions";

export function DealerReview({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [reason, setReason] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ error?: string }>) => start(async () => { setError(null); const r = await fn(); if (r.error) setError(r.error); else { setOpen(false); router.refresh(); } });
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status !== "verified" && <Button size="sm" disabled={pending} onClick={() => run(() => verifyDealer(id))}>Verify</Button>}
        <Button size="sm" variant="outline" className="text-destructive" disabled={pending} onClick={() => setOpen((o) => !o)}>{status === "verified" ? "Remove verification" : "Reject"}</Button>
      </div>
      {open && (
        <div className="flex flex-wrap gap-2">
          <Input aria-label="Reason" placeholder="e.g. Licence copy is unreadable or expired" value={reason} onChange={(e) => setReason(e.target.value)} className="flex-1" maxLength={500} />
          <Button size="sm" variant="outline" className="text-destructive" disabled={pending || reason.trim().length < 5} onClick={() => run(() => rejectDealer(id, reason))}>Send</Button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
