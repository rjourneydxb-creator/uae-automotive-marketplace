import Link from "@/components/i18n/link";
import type { Landing } from "@/lib/search/landing";

/** Internal links to related landing pages. Only pages with cars are linked. */
export function LandingLinks({ groups }: { groups: Landing["links"] }) {
  const withCars = groups.map((g) => ({ ...g, items: g.items.filter((i) => i.count > 0) })).filter((g) => g.items.length > 0);
  if (!withCars.length) return null;
  return (
    <div className="mt-10 space-y-6">
      {withCars.map((g) => (
        <section key={g.title}>
          <h2 className="font-semibold">{g.title}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {g.items.slice(0, 40).map((i) => (
              <li key={i.href}><Link href={i.href} className="inline-block rounded-full border px-3 py-1 text-sm hover:bg-muted">{i.name} <span className="text-muted-foreground">({i.count})</span></Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
