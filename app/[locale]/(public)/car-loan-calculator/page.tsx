import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { LoanCalculator } from "@/components/tools/loan-calculator";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "Car Loan Calculator UAE | Monthly Payment in AED",
  description: "Work out your monthly car loan payment in AED. Change the price, down payment, interest rate and term, and compare flat and reducing-balance rates.",
  alternates: { canonical: "/car-loan-calculator/" },
};

const faqs = [
  { q: "How is the monthly payment calculated?", a: "For a reducing-balance rate we use the standard amortisation formula. For a flat rate, interest is charged on the full loan amount for the whole term and split evenly across the months." },
  { q: "What is the difference between a flat rate and a reducing rate?", a: "With a reducing rate you pay interest only on what you still owe, so interest falls as you repay. A flat rate always charges interest on the original amount, so the same headline rate costs noticeably more." },
  { q: "Is this a loan offer?", a: "No. This is an estimate for planning only. Your bank's offer depends on your salary, credit history, the car and the bank's own fees and insurance requirements." },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumbs items={[{ name: "Car loan calculator", href: "/car-loan-calculator/" }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">Car loan calculator</h1>
      <p className="mt-2 max-w-3xl text-muted-foreground">Estimate your monthly payment before you visit the bank. Results are estimates only and exclude fees and insurance.</p>
      <div className="mt-8"><LoanCalculator /></div>
      <section className="mt-12 max-w-3xl" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-2xl font-bold">Questions</h2>
        <div className="mt-4 divide-y rounded-lg border">
          {faqs.map((f) => <details key={f.q} className="p-4"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-sm text-muted-foreground">{f.a}</p></details>)}
        </div>
        <p className="mt-6 text-sm">Read more in our guide to <Link href="/car-guides/finance/car-loan-basics/" className="text-primary underline">car loan basics in the UAE</Link>.</p>
      </section>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }} />
    </div>
  );
}
