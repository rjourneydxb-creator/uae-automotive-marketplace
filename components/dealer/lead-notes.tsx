"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { saveLeadNotes } from "@/app/dealer-dashboard/actions";

export function LeadNotes({ id, initial }: { id: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(true);
  const [pending, start] = useTransition();
  return (
    <div className="space-y-1">
      <label htmlFor={`notes-${id}`} className="text-xs text-muted-foreground">Private notes</label>
      <Textarea id={`notes-${id}`} rows={2} value={value} maxLength={2000} onChange={(e) => { setValue(e.target.value); setSaved(false); }} className="min-h-0" />
      {!saved && <Button size="sm" variant="outline" disabled={pending} onClick={() => start(async () => { const r = await saveLeadNotes(id, value); if (!r.error) setSaved(true); })}>{pending ? "Saving…" : "Save note"}</Button>}
    </div>
  );
}
