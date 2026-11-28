import { cn } from "@/lib/utils";

const STEPS = ["Your car", "Details & price", "Contact", "Photos", "Review"];

export function SellSteps({ current, onSelect }: { current: number; onSelect?: (i: number) => void }) {
  return (
    <ol className="flex flex-wrap gap-2 text-sm" aria-label="Steps">
      {STEPS.map((s, i) => {
        const clickable = onSelect && i <= 2;
        const content = (
          <>
            <span className={cn("flex size-6 items-center justify-center rounded-full border text-xs", i === current ? "border-primary bg-primary text-primary-foreground" : i < current ? "border-primary text-primary" : "")}>{i + 1}</span>
            <span className={cn(i === current ? "font-semibold" : "text-muted-foreground")}>{s}</span>
          </>
        );
        return (
          <li key={s} aria-current={i === current ? "step" : undefined}>
            {clickable ? (
              <button type="button" onClick={() => onSelect(i)} className="flex items-center gap-2 rounded-md px-1 hover:bg-muted">{content}</button>
            ) : (
              <span className="flex items-center gap-2 px-1">{content}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
