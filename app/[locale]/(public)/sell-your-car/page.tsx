import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Camera, CheckCircle2, ClipboardList, MessageCircle } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Button } from "@/components/ui/button";
import { LISTING_LIFETIME_DAYS } from "@/lib/listing-status";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sell Your Car in the UAE for Free",
  description: `List your car for free on ${site.name} and reach buyers across Dubai, Abu Dhabi, Sharjah and every emirate. Takes about five minutes.`,
  alternates: { canonical: "/sell-your-car/" },
};

const steps = [
  { icon: ClipboardList, title: "Describe your car", text: "Make, model, year, mileage, spec and price. Add the features buyers search for." },
  { icon: Camera, title: "Add photos", text: "Up to 20 photos. Clear daylight shots of the outside, inside, dashboard and tyres work best." },
  { icon: CheckCircle2, title: "Quick review", text: "Our team checks every listing before it goes live, usually within a few hours." },
  { icon: MessageCircle, title: "Talk to buyers", text: "Buyers call, WhatsApp or message you. Enquiries also appear in your dashboard." },
];

const tips = [
  "Price it right: compare similar cars on the site by year, mileage and spec.",
  "Mention the regional spec (GCC, American, Japanese) and whether it's under warranty.",
  "Have the registration card (Mulkiya) and service records ready for viewings.",
  "Meet buyers in a public place and never hand over the car before payment clears.",
];

export default function SellYourCarPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Sell your car", href: "/sell-your-car/" }]} />
      <section className="mt-6 rounded-xl bg-primary p-8 text-primary-foreground sm:p-12">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Sell your car for free</h1>
        <p className="mt-3 max-w-2xl text-lg opacity-90">Reach buyers in all seven emirates. Your listing stays live for {LISTING_LIFETIME_DAYS} days and you can renew it anytime.</p>
        <Button asChild size="lg" variant="secondary" className="mt-6"><Link href="/dashboard/listings/new/">Start your listing</Link></Button>
        <p className="mt-3 text-sm opacity-80">You&apos;ll be asked to log in or create a free account first.</p>
      </section>

      <section className="mt-12" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-2xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="rounded-lg border p-5">
              <Icon className="size-6 text-primary" aria-hidden />
              <h3 className="mt-3 font-semibold">{i + 1}. {title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12" aria-labelledby="tips-heading">
        <h2 id="tips-heading" className="text-2xl font-bold">Tips for a quick sale</h2>
        <ul className="mt-4 list-disc space-y-2 ps-5 text-muted-foreground">{tips.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="mt-12 rounded-lg border p-6">
        <h2 className="text-xl font-semibold">Are you a dealer?</h2>
        <p className="mt-1 text-sm text-muted-foreground">Dealer accounts with a business profile, stock dashboard and verified badge are coming soon. <Link href="/contact-us/" className="text-primary underline">Get in touch</Link> to join early.</p>
      </section>
    </div>
  );
}
