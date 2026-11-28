import Link from "@/components/i18n/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { DealerCard } from "@/components/dealer/dealer-card";
import { Button } from "@/components/ui/button";
import { getVerifiedDealers } from "@/lib/data/dealers";
import { getEmirates, getLocations } from "@/lib/data/reference";
import { cn } from "@/lib/utils";

export async function DealerDirectory({ emirateSlug }: { emirateSlug?: string }) {
  const [dealers, emirates, locations] = await Promise.all([getVerifiedDealers(), getEmirates(), getLocations()]);
  const emirate = emirateSlug ? emirates.find((e) => e.slug === emirateSlug) : null;
  const inEmirate = (locId: number | null) => {
    if (!emirate) return true;
    if (locId === emirate.id) return true;
    return locations.find((l) => l.id === locId)?.parent_id === emirate.id;
  };
  const list = dealers.filter((d) => inEmirate(d.location_id));
  const title = emirate ? `Car Dealers in ${emirate.name}` : "Car Dealers in the UAE";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={emirate ? [{ name: "Car dealers", href: "/car-dealers/" }, { name: emirate.name, href: `/car-dealers/${emirate.slug}/` }] : [{ name: "Car dealers", href: "/car-dealers/" }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Every dealer listed here has had its UAE trade licence checked by our team.</p>
        </div>
        <Button asChild variant="outline"><Link href="/dealer-register/">Register your dealership</Link></Button>
      </div>
      <nav aria-label="Emirates" className="mt-6 flex flex-wrap gap-2">
        <Link href="/car-dealers/" className={cn("rounded-full border px-3 py-1 text-sm", !emirate ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>All emirates</Link>
        {emirates.map((e) => <Link key={e.slug} href={`/car-dealers/${e.slug}/`} className={cn("rounded-full border px-3 py-1 text-sm", emirate?.slug === e.slug ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{e.name}</Link>)}
      </nav>
      {list.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
          <p className="font-medium">No verified dealers {emirate ? `in ${emirate.name} ` : ""}yet.</p>
          <p className="mt-1 text-sm text-muted-foreground">Dealers appear here once their trade licence is verified.</p>
        </div>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{list.map((d) => <li key={d.id}><DealerCard dealer={d} /></li>)}</ul>
      )}
    </div>
  );
}
