import { STATUS_LABELS, STATUS_TONE, type ListingStatus } from "@/lib/listing-status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: ListingStatus }) {
  return <span className={cn("inline-block rounded px-2 py-0.5 text-xs font-medium", STATUS_TONE[status])}>{STATUS_LABELS[status]}</span>;
}
