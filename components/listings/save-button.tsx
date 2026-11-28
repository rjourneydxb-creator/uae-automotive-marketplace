"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleSaved } from "@/app/dashboard/listings/actions";

export function SaveButton({ listingId, returnTo }: { listingId: string; returnTo: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [pending, start] = useTransition();
  return (
    <Button type="button" variant="outline" disabled={pending} aria-pressed={Boolean(saved)}
      onClick={() => start(async () => {
        const res = await toggleSaved(listingId);
        if (res.signIn) router.push(`/login/?next=${encodeURIComponent(returnTo)}`);
        else if (res.saved !== undefined) setSaved(res.saved);
      })}>
      <Heart className={saved ? "size-4 fill-red-500 text-red-500" : "size-4"} aria-hidden />
      {saved ? "Saved" : "Save"}
    </Button>
  );
}
