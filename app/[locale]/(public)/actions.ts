"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { getIpHash } from "@/lib/request";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { contactSchema, enquirySchema, type ActionState } from "@/lib/validation/enquiry";
import { reportSchema } from "@/lib/validation/listing";
import { getCurrentUser } from "@/lib/auth/session";

const HOUR = 60 * 60 * 1000;
const UNAVAILABLE = "Messages can't be sent right now. Please call or WhatsApp the seller instead.";

export async function sendEnquiry(_prev: ActionState, formData: FormData): Promise<ActionState> {
  // Honeypot: real people never fill the hidden "website" field.
  if (formData.get("website")) return { ok: true };

  const parsed = enquirySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const d = parsed.data;

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { error: UNAVAILABLE };
  const admin = createAdminClient();
  const ipHash = await getIpHash();

  const { data: listing } = await admin
    .from("listings")
    .select("id, seller_id, dealer_id, title, status, is_demo")
    .eq("id", d.listingId)
    .maybeSingle();
  if (!listing || listing.status !== "published") return { error: "This car is no longer available." };

  // Rate limit: 5 enquiries per hour per visitor.
  const since = new Date(Date.now() - HOUR).toISOString();
  const { count } = await admin.from("leads").select("id", { count: "exact", head: true }).eq("ip_hash", ipHash).gte("created_at", since);
  if ((count ?? 0) >= 5) return { error: "You've sent several messages in the last hour. Please try again later." };

  // Same person, same car, within a day: treat as already sent.
  const contactFilter = [d.phone && `phone.eq.${d.phone}`, d.email && `email.eq.${d.email}`].filter(Boolean).join(",");
  const { count: dupes } = await admin
    .from("leads")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", listing.id)
    .gte("created_at", new Date(Date.now() - 24 * HOUR).toISOString())
    .or(contactFilter);
  if ((dupes ?? 0) > 0) return { ok: true };

  const { error } = await admin.from("leads").insert({
    listing_id: listing.id,
    seller_id: listing.seller_id,
    dealer_id: listing.dealer_id,
    name: d.name,
    phone: d.phone ?? null,
    email: d.email ?? null,
    message: d.message ?? null,
    source: "form",
    ip_hash: ipHash,
    idempotency_key: d.idempotencyKey,
  });
  // A repeated submit with the same key hits the unique index: that's fine.
  if (error && error.code !== "23505") return { error: "Something went wrong. Please try again." };

  if (!error && !listing.is_demo) {
    const { data: seller } = await admin.auth.admin.getUserById(listing.seller_id);
    if (seller?.user?.email) {
      await sendEmail({
        to: seller.user.email,
        subject: `New enquiry: ${listing.title}`,
        replyTo: d.email,
        text: `${d.name} is interested in your ${listing.title} on ${site.name}.\n\nPhone: ${d.phone ?? "-"}\nEmail: ${d.email ?? "-"}\n\n${d.message ?? ""}`,
      });
    }
  }
  return { ok: true };
}

export async function sendContactMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (formData.get("website")) return { ok: true };
  const parsed = contactSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { error: "The contact form isn't available right now. Please email us instead." };

  const admin = createAdminClient();
  const ipHash = await getIpHash();
  const { count } = await admin
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(Date.now() - HOUR).toISOString());
  if ((count ?? 0) >= 3) return { error: "You've sent several messages in the last hour. Please try again later." };

  const d = parsed.data;
  const { error } = await admin.from("contact_messages").insert({
    name: d.name, email: d.email, phone: d.phone ?? null, subject: d.subject || null, message: d.message, ip_hash: ipHash,
  });
  if (error) return { error: "Something went wrong. Please try again." };

  if (process.env.CONTACT_INBOX) {
    await sendEmail({ to: process.env.CONTACT_INBOX, subject: `Contact form: ${d.subject || d.name}`, replyTo: d.email, text: `${d.name} <${d.email}> ${d.phone ?? ""}\n\n${d.message}` });
  }
  return { ok: true };
}

export async function reportListing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (formData.get("website")) return { ok: true };
  const parsed = reportSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { error: "Reporting isn't available right now. Please use the contact form." };

  const admin = createAdminClient();
  const ipHash = await getIpHash();
  const user = await getCurrentUser();
  const { count } = await admin
    .from("listing_reports")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", new Date(Date.now() - 24 * HOUR).toISOString());
  if ((count ?? 0) >= 10) return { error: "You've sent several reports today. Please use the contact form." };

  const { error } = await admin.from("listing_reports").insert({
    listing_id: parsed.data.listingId,
    reporter_id: user?.id ?? null,
    reason: parsed.data.reason,
    details: parsed.data.details || null,
    ip_hash: ipHash,
  });
  if (error) return { error: "Something went wrong. Please try again." };
  return { ok: true };
}
