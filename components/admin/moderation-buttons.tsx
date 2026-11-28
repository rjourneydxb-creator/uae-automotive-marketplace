"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { approveListing, rejectListing } from "@/app/admin/actions";

const QUICK_REASONS = [
  "Photos are unclear or don't show the car. Please add clear photos of the exterior and interior.",
  "The price looks wrong. Please check the price in AED.",
  "Please remove phone numbers and links from the description.",
  "Details don't match the photos (make, model or year).",
];

export function ModerationButtons({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const live = status === "published" || status === "paused";

  const run = (fn: () => Promise<{ error?: string }>) =>
    start(async () => {
      setError(null);
      const res = await fn();
      if (res.error) setError(res.error);
      else { setRejecting(false); setReason(""); router.refresh(); }
    });

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {status === "pending_review" && <Button size="sm" disabled={pending} onClick={() => run(() => approveListing(id))}>Approve</Button>}
        {(status === "pending_review" || live) && (
          <Button size="sm" variant="outline" className="text-destructive" disabled={pending} onClick={() => setRejecting((r) => !r)}>
            {live ? "Take down" : "Reject"}
          </Button>
        )}
      </div>
      {rejecting && (
        <div className="space-y-2 rounded-md border p-3">
          <label htmlFor={`reason-${id}`} className="text-sm font-medium">Reason (sent to the seller)</label>
          <Input id={`reason-${id}`} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
          <div className="flex flex-wrap gap-1">
            {QUICK_REASONS.map((r) => (
              <button key={r} type="button" onClick={() => setReason(r)} className="rounded border px-2 py-0.5 text-left text-xs hover:bg-muted">{r.split(".")[0]}</button>
            ))}
          </div>
          <Button size="sm" variant="outline" className="text-destructive" disabled={pending || reason.trim().length < 5} onClick={() => run(() => rejectListing(id, reason))}>
            Send {live ? "takedown" : "rejection"}
          </Button>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
