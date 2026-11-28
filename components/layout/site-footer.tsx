import Link from "next/link";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Buy",
    links: [
      { label: "Cars for sale", href: "/cars-for-sale/" },
      { label: "Used cars", href: "/used-cars-for-sale/" },
      { label: "New cars", href: "/new-cars-for-sale/" },
      { label: "Luxury cars", href: "/luxury-cars-for-sale/" },
      { label: "Electric cars", href: "/electric-cars-for-sale/" },
    ],
  },
  {
    title: "Sell",
    links: [
      { label: "Sell your car", href: "/sell-your-car/" },
      { label: "Dealer sign-up", href: "/dealer-register/" },
      { label: "Car dealers", href: "/car-dealers/" },
      { label: "Car loan calculator", href: "/car-loan-calculator/" },
      { label: "Car guides", href: "/car-guides/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about-us/" },
      { label: "Contact us", href: "/contact-us/" },
      { label: "Terms of use", href: "/terms/" },
      { label: "Privacy policy", href: "/privacy-policy/" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-4">
        <div>
          <p className="font-bold text-primary">{site.name}</p>
          <p className="mt-2 text-sm text-muted-foreground">New and used cars across the UAE.</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-sm font-semibold">{col.title}</p>
            <ul className="mt-2 space-y-1 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-muted-foreground hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {site.name}. All prices in AED.
      </p>
    </footer>
  );
}
