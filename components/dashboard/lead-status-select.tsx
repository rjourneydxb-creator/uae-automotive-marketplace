"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Select } from "@/components/ui/select";
import { updateLeadStatus } from "@/app/dashboard/listings/actions";

export const LEAD_STATUSES = {
  new: "New", contacted: "Contacted", qualified: "Serious buyer", viewing_scheduled: "Viewing booked",
  negotiating: "Negotiating", won: "Sold to this buyer", lost: "Not interested", spam: "Spam",
} as const;

export function LeadStatusSelect({ id, value }: { id: string; value: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Select aria-label="Enquiry status" className="w-auto" defaultValue={value} disabled={pending}
      onChange={(e) => { const v = e.target.value; start(async () => { await updateLeadStatus(id, v); router.refresh(); }); }}>
      {Object.entries(LEAD_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </Select>
  );
}
