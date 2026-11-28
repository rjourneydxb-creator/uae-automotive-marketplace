import Link from "@/components/i18n/link";
import { T, type DictKey } from "@/components/i18n/t";
import { site } from "@/lib/site";

const columns: { title: DictKey; links: { label: DictKey; href: string }[] }[] = [
  {
    title: "footer.buy",
    links: [
      { label: "footer.carsForSale", href: "/cars-for-sale/" },
      { label: "footer.usedCars", href: "/used-cars-for-sale/" },
      { label: "footer.newCars", href: "/new-cars-for-sale/" },
      { label: "footer.luxuryCars", href: "/luxury-cars-for-sale/" },
      { label: "footer.electricCars", href: "/electric-cars-for-sale/" },
    ],
  },
  {
    title: "footer.sell",
    links: [
      { label: "footer.sellYourCar", href: "/sell-your-car/" },
      { label: "footer.dealerSignup", href: "/dealer-register/" },
      { label: "footer.carDealers", href: "/car-dealers/" },
      { label: "footer.loanCalculator", href: "/car-loan-calculator/" },
      { label: "footer.guides", href: "/car-guides/" },
    ],
  },
  {
    title: "footer.company",
    links: [
      { label: "footer.about", href: "/about-us/" },
      { label: "footer.contact", href: "/contact-us/" },
      { label: "footer.terms", href: "/terms/" },
      { label: "footer.privacy", href: "/privacy-policy/" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div>
          <p className="font-bold text-primary">{site.name}</p>
          <p className="mt-2 text-sm text-muted-foreground"><T k="footer.tagline" /></p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold"><T k={col.title} /></p>
            <ul className="mt-2 space-y-1 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-muted-foreground hover:text-foreground">
                    <T k={l.label} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {site.name}. <T k="footer.rights" />
      </p>
    </footer>
  );
}
