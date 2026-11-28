import type { Metadata } from "next";
import { ProsePage } from "@/components/layout/prose-page";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of Use", alternates: { canonical: "/terms/" } };

// Starter terms. These must be reviewed by a UAE legal adviser before launch.
export default function Page() {
  return (
    <ProsePage title="Terms of use" path="/terms/" updated="28 November 2026">
      <p>These terms apply to your use of {site.name}. By using the site you agree to them.</p>
      <h2>1. What we provide</h2>
      <p>{site.name} is an online listing platform. We are not a party to any sale between buyers and sellers, we do not own or inspect the vehicles listed, and we do not handle payments.</p>
      <h2>2. Accounts</h2>
      <p>You must give accurate details and keep your password secure. We may suspend accounts that break these terms.</p>
      <h2>3. Listings</h2>
      <ul>
        <li>Listings must describe a real vehicle that you are entitled to sell, with an honest price, mileage and condition.</li>
        <li>Photos must be your own or used with permission.</li>
        <li>We may edit, reject or remove any listing, and listings expire after a set period.</li>
      </ul>
      <h2>4. Buyers</h2>
      <p>Check the vehicle, its registration and its history yourself before paying. Never send a deposit to someone you have not met.</p>
      <h2>5. Prohibited use</h2>
      <p>No fraud, spam, scraping, misleading listings or harassment of other users.</p>
      <h2>6. Liability</h2>
      <p>The site is provided as is. To the extent the law allows, we are not liable for losses arising from transactions between users.</p>
      <h2>7. Governing law</h2>
      <p>These terms are governed by the laws of the United Arab Emirates.</p>
    </ProsePage>
  );
}
