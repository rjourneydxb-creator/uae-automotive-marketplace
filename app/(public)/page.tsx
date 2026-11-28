import Link from "next/link";
import { Button } from "@/components/ui/button";

const emirates = ["Dubai", "Abu Dhabi", "Sharjah", "Ajman", "Ras Al Khaimah", "Fujairah", "Umm Al Quwain"];

// Phase 1 placeholder home page. The full home page (hero search, featured cars,
// makes, emirates, dealers, guides, FAQ) is built in phase 2.
export default function HomePage() {
  return (
    <>
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Cars for sale across the UAE
          </h1>
          <p className="mt-4 max-w-xl text-lg opacity-90">
            Browse new and used cars from private sellers and verified dealers in every emirate.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link href="/cars-for-sale/">Browse cars</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
              <Link href="/sell-your-car/">Sell your car</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-xl font-semibold">Browse by emirate</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {emirates.map((e) => (
            <li key={e} className="rounded-full border px-4 py-1.5 text-sm text-muted-foreground">
              {e}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
