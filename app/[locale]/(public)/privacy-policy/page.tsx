import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { ProsePage } from "@/components/layout/prose-page";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy-policy/" } };

// Starter policy aligned with UAE PDPL principles. Review with a legal adviser before launch.
export default function Page() {
  return (
    <ProsePage title="Privacy policy" path="/privacy-policy/" updated="28 November 2026">
      <p>This policy explains what personal data {site.name} collects and how we use it.</p>
      <h2>Data we collect</h2>
      <ul>
        <li>Account details: name, email, phone number.</li>
        <li>Listing details you publish, including contact numbers you choose to show.</li>
        <li>Enquiries you send to sellers: your name, phone or email, and message.</li>
        <li>Technical data: a one-way hash of your IP address for spam prevention, and basic usage analytics.</li>
      </ul>
      <h2>How we use it</h2>
      <p>To run your account, publish listings, pass your enquiry to the seller you contacted, prevent fraud and spam, and improve the site. We do not sell personal data.</p>
      <h2>Who we share it with</h2>
      <p>The seller or dealer you contact, and service providers that host the site, store data and send email on our behalf.</p>
      <h2>Your rights</h2>
      <p>You can ask to see, correct or delete your personal data. <Link href="/contact-us/">Contact us</Link> and we will respond within 30 days.</p>
      <h2>Retention</h2>
      <p>We keep account data while your account is open, and enquiries for up to 24 months, unless the law requires longer.</p>
    </ProsePage>
  );
}
