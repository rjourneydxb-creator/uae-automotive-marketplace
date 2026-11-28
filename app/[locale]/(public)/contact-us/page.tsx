import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";
import { ProsePage } from "@/components/layout/prose-page";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact the ${site.name} team about listings, dealer accounts, reports or partnerships.`,
  alternates: { canonical: "/contact-us/" },
};

export default function Page() {
  return (
    <ProsePage title="Contact us" path="/contact-us/">
      <p>Questions about a listing, your account or becoming a dealer partner? Send us a message and we&apos;ll reply by email. To report a listing, include its link.</p>
      <div className="pt-2 text-foreground"><ContactForm /></div>
    </ProsePage>
  );
}
