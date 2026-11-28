import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { ProsePage } from "@/components/layout/prose-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `${site.name} is a UAE car marketplace connecting buyers with private sellers and verified dealers across all seven emirates.`,
  alternates: { canonical: "/about-us/" },
};

export default function Page() {
  return (
    <ProsePage title="About us" path="/about-us/">
      <p>{site.name} is a car marketplace built for the UAE. We help people buy and sell new and used cars in Dubai, Abu Dhabi, Sharjah, Ajman, Ras Al Khaimah, Fujairah and Umm Al Quwain.</p>
      <h2>What we do</h2>
      <ul>
        <li>Buyers search every listing by make, model, budget, year, mileage and regional spec, then contact the seller directly.</li>
        <li>Private sellers list a car for free and manage enquiries from their dashboard.</li>
        <li>Dealers get a business profile, a stock dashboard and a verified badge once their trade licence is checked.</li>
      </ul>
      <h2>How we keep it safe</h2>
      <p>Listings are reviewed before they go live, and anyone can report a listing that looks wrong. We never ask buyers to pay through the site, and we recommend seeing a car and its papers in person before paying a deposit.</p>
      <p>Questions or feedback? <Link href="/contact-us/">Get in touch</Link>.</p>
    </ProsePage>
  );
}
