"use client";

import { useEffect } from "react";

/** Counts a view once per browser session per listing. */
export function ViewBeacon({ listingId }: { listingId: string }) {
  useEffect(() => {
    const key = `viewed:${listingId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch { /* storage blocked: still count */ }
    fetch(`/api/listings/${listingId}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [listingId]);
  return null;
}
