// Seller-facing status labels and the actions each status allows.
export type ListingStatus = "draft" | "pending_review" | "approved" | "published" | "rejected" | "paused" | "sold" | "expired" | "archived";

export const STATUS_LABELS: Record<ListingStatus, string> = {
  draft: "Draft",
  pending_review: "In review",
  approved: "Approved",
  published: "Live",
  rejected: "Needs changes",
  paused: "Paused",
  sold: "Sold",
  expired: "Expired",
  archived: "Archived",
};

export const STATUS_TONE: Record<ListingStatus, string> = {
  draft: "bg-muted text-foreground",
  pending_review: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  published: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  paused: "bg-slate-200 text-slate-900",
  sold: "bg-blue-100 text-blue-900",
  expired: "bg-slate-200 text-slate-900",
  archived: "bg-slate-200 text-slate-900",
};

export type SellerAction = "submit" | "withdraw" | "pause" | "resume" | "sold" | "renew" | "archive" | "delete";

export const ACTION_TARGET: Record<Exclude<SellerAction, "delete">, ListingStatus> = {
  submit: "pending_review",
  withdraw: "draft",
  pause: "paused",
  resume: "published",
  sold: "sold",
  renew: "pending_review",
  archive: "archived",
};

/** Mirrors the transitions the database trigger allows for sellers. */
export function allowedActions(status: ListingStatus, everPublished: boolean): SellerAction[] {
  switch (status) {
    case "draft": return ["submit", "delete"];
    case "rejected": return ["submit", "archive"];
    case "pending_review": return ["withdraw"];
    case "published": return ["pause", "sold", "archive"];
    case "paused": return everPublished ? ["resume", "sold", "archive"] : ["sold", "archive"];
    case "expired": return ["renew", "archive"];
    case "sold": return ["archive"];
    default: return [];
  }
}

export const ACTION_LABELS: Record<SellerAction, string> = {
  submit: "Submit for review",
  withdraw: "Back to draft",
  pause: "Pause",
  resume: "Make live again",
  sold: "Mark as sold",
  renew: "Renew",
  archive: "Archive",
  delete: "Delete draft",
};

export const LISTING_LIFETIME_DAYS = 60;
