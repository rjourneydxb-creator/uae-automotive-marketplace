import Link from "@/components/i18n/link";
import { cn } from "@/lib/utils";
import { T } from "@/components/i18n/t";

export function Pagination({ page, pageCount, hrefFor }: { page: number; pageCount: number; hrefFor: (p: number) => string }) {
  if (pageCount <= 1) return null;
  const pages = Array.from(new Set([1, page - 1, page, page + 1, pageCount])).filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b);
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-1">
      {page > 1 && <Link rel="prev" href={hrefFor(page - 1)} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"><T k="search.previous" /></Link>}
      {pages.map((p, i) => (
        <span key={p} className="flex items-center gap-1">
          {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
          <Link
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn("rounded-md border px-3 py-1.5 text-sm", p === page ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < pageCount && <Link rel="next" href={hrefFor(page + 1)} className="rounded-md border px-3 py-1.5 text-sm hover:bg-muted"><T k="search.next" /></Link>}
    </nav>
  );
}
