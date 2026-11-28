"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveSearch } from "@/app/dashboard/listings/actions";

export function SaveSearchButton({ path, query, name }: { path: string; query: string; name: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saved" | string>("idle");
  const [pending, start] = useTransition();
  if (state === "saved") return <span className="text-sm text-primary">Search saved to your account</span>;
  return (
    <span className="flex items-center gap-2">
      <Button type="button" size="sm" variant="outline" disabled={pending}
        onClick={() => start(async () => {
          const res = await saveSearch(path, query, name);
          if (res.signIn) router.push(`/login/?next=${encodeURIComponent(path + query)}`);
          else setState(res.error ?? "saved");
        })}>
        <Bookmark className="size-4" aria-hidden />Save this search
      </Button>
      {state !== "idle" && <span className="text-sm text-destructive">{state}</span>}
    </span>
  );
}
