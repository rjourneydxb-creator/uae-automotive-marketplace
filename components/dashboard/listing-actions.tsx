"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { listingAction } from "@/app/dashboard/listings/actions";
import { ACTION_LABELS, allowedActions, type ListingStatus, type SellerAction } from "@/lib/listing-status";

const DANGER: SellerAction[] = ["delete", "archive"];

export function ListingActions({ id, status, everPublished, size = "sm" }: { id: string; status: ListingStatus; everPublished: boolean; size?: "sm" | "default" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [confirm, setConfirm] = useState<SellerAction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const actions = allowedActions(status, everPublished);
  if (!actions.length) return null;

  function run(a: SellerAction) {
    if (DANGER.includes(a) && confirm !== a) { setConfirm(a); return; }
    setConfirm(null);
    setError(null);
    start(async () => {
      const res = await listingAction(id, a);
      if (res.error) setError(res.error);
      else if (a === "delete") router.push("/dashboard/listings/");
      else router.refresh();
    });
  }

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-2">
        {actions.map((a) => (
          <Button key={a} type="button" size={size} variant={a === "submit" || a === "renew" || a === "resume" ? "default" : "outline"} disabled={pending} onClick={() => run(a)}
            className={DANGER.includes(a) ? "text-destructive" : undefined}>
            {confirm === a ? `Confirm: ${ACTION_LABELS[a].toLowerCase()}` : ACTION_LABELS[a]}
          </Button>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
