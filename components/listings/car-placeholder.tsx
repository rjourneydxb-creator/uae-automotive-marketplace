import { cn } from "@/lib/utils";

/** Neutral illustration shown until a listing has photos. */
export function CarPlaceholder({ className, label }: { className?: string; label?: string }) {
  return (
    <div className={cn("flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary to-muted", className)}>
      <svg viewBox="0 0 120 48" className="w-1/2 text-primary/30" role="img" aria-label={label ?? "No photo yet"}>
        <path
          fill="currentColor"
          d="M14 34c-3 0-5-2-5-4v-5c0-2 1-3 3-4l14-4 12-8c2-1 4-2 7-2h26c3 0 5 1 7 3l10 9 15 3c3 1 5 3 5 6v2c0 2-2 4-4 4h-6a10 10 0 0 0-20 0H40a10 10 0 0 0-20 0h-6Zm16-4a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm60 0a6 6 0 1 1 0 12 6 6 0 0 1 0-12ZM46 12l-9 7h24V12H46Zm19 0v7h26l-7-6c-1-1-2-1-3-1H65Z"
        />
      </svg>
    </div>
  );
}
