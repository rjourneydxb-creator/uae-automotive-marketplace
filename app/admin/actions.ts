"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/admin";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { listingPath } from "@/lib/listings";
import { LISTING_LIFETIME_DAYS } from "@/lib/listing-status";
import { site } from "@/lib/site";
import { rejectSchema } from "@/lib/validation/listing";

type Result = { error?: string };
const NO_KEY = "SUPABASE_SERVICE_ROLE_KEY is not set on this deployment, so admin actions are disabled.";

async function staffClient() {
  const user = await requireStaff();
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error(NO_KEY);
  return { user, admin: createAdminClient() };
}

async function notifySeller(admin: ReturnType<typeof createAdminClient>, sellerId: string, subject: string, text: string) {
  const { data } = await admin.auth.admin.getUserById(sellerId);
  if (data?.user?.email) await sendEmail({ to: data.user.email, subject, text });
}

export async function approveListing(listingId: string): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  const { data: l } = await admin.from("listings").select("id, status, seller_id, title, slug, public_id, condition, published_at, is_demo").eq("id", listingId).maybeSingle();
  if (!l) return { error: "Listing not found." };
  if (l.status !== "pending_review") return { error: "Only listings in review can be approved." };

  const now = new Date();
  const update = {
    status: "published",
    rejection_reason: null,
    published_at: l.published_at ?? now.toISOString(),
    expires_at: new Date(now.getTime() + LISTING_LIFETIME_DAYS * 86_400_000).toISOString(),
  };
  const { error } = await admin.from("listings").update(update).eq("id", listingId);
  if (error) return { error: "Couldn't approve the listing." };
  await audit(admin, { actorId: user.id, action: "listing.approve", entity: "listing", entityId: listingId, oldValues: { status: l.status }, newValues: update });
  if (!l.is_demo) await notifySeller(admin, l.seller_id, `Your ${l.title} is live`, `Good news: your listing "${l.title}" is now live on ${site.name}.\n\n${site.url}${listingPath(l)}\n\nIt stays online for ${LISTING_LIFETIME_DAYS} days.`);
  revalidatePath("/admin/listings/");
  revalidatePath(listingPath(l));
  return {};
}

export async function rejectListing(listingId: string, reason: string): Promise<Result> {
  const parsed = rejectSchema.safeParse({ listingId, reason });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  const { data: l } = await admin.from("listings").select("id, status, seller_id, title, slug, public_id, condition, is_demo").eq("id", listingId).maybeSingle();
  if (!l) return { error: "Listing not found." };
  if (!["pending_review", "published", "paused"].includes(l.status)) return { error: "This listing can't be rejected in its current state." };

  const update = { status: "rejected", rejection_reason: parsed.data.reason };
  const { error } = await admin.from("listings").update(update).eq("id", listingId);
  if (error) return { error: "Couldn't reject the listing." };
  await audit(admin, { actorId: user.id, action: l.status === "pending_review" ? "listing.reject" : "listing.takedown", entity: "listing", entityId: listingId, oldValues: { status: l.status }, newValues: update });
  if (!l.is_demo) await notifySeller(admin, l.seller_id, `Changes needed: ${l.title}`, `Our team reviewed your listing "${l.title}" and needs a change before it can go live:\n\n${parsed.data.reason}\n\nEdit it from your dashboard and submit again: ${site.url}/dashboard/listings/${l.id}/`);
  revalidatePath("/admin/listings/");
  revalidatePath(listingPath(l));
  return {};
}

export async function resolveReport(reportId: string, status: "actioned" | "dismissed" | "reviewing"): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  const { error } = await admin.from("listing_reports").update({ status }).eq("id", reportId);
  if (error) return { error: "Couldn't update the report." };
  await audit(admin, { actorId: user.id, action: `report.${status}`, entity: "listing_report", entityId: reportId });
  revalidatePath("/admin/reports/");
  return {};
}

export async function setMessageStatus(id: string, status: "new" | "replied" | "closed" | "spam"): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { error } = await ctx.admin.from("contact_messages").update({ status }).eq("id", id);
  if (error) return { error: "Couldn't update the message." };
  revalidatePath("/admin/messages/");
  return {};
}

const ROLES = ["user", "dealer_owner", "dealer_staff", "moderator", "admin"] as const;

export async function setUserRole(userId: string, role: string): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  if (user.profile?.role !== "admin") return { error: "Only admins can change roles." };
  if (!ROLES.includes(role as (typeof ROLES)[number])) return { error: "Unknown role." };
  if (userId === user.id) return { error: "You can't change your own role." };
  const { data: old } = await admin.from("profiles").select("role").eq("id", userId).maybeSingle();
  const { error } = await admin.from("profiles").update({ role }).eq("id", userId);
  if (error) return { error: "Couldn't change the role." };
  await audit(admin, { actorId: user.id, action: "user.role", entity: "profile", entityId: userId, oldValues: old, newValues: { role } });
  revalidatePath("/admin/users/");
  return {};
}

export async function setUserStatus(userId: string, status: "active" | "suspended"): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  if (user.profile?.role !== "admin") return { error: "Only admins can suspend accounts." };
  if (userId === user.id) return { error: "You can't suspend yourself." };
  const { error } = await admin.from("profiles").update({ status }).eq("id", userId);
  if (error) return { error: "Couldn't update the account." };
  if (status === "suspended") {
    // Hide their live cars while suspended.
    await admin.from("listings").update({ status: "paused" }).eq("seller_id", userId).eq("status", "published");
  }
  await audit(admin, { actorId: user.id, action: `user.${status}`, entity: "profile", entityId: userId });
  revalidatePath("/admin/users/");
  return {};
}

export async function verifyDealer(dealerId: string): Promise<Result> {
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  const { data: d } = await admin.from("dealers").select("id, owner_id, business_name, slug, verification_status, email").eq("id", dealerId).maybeSingle();
  if (!d) return { error: "Dealer not found." };
  const update = { verification_status: "verified", verified_at: new Date().toISOString(), rejection_reason: null };
  const { error } = await admin.from("dealers").update(update).eq("id", dealerId);
  if (error) return { error: "Couldn't verify the dealer." };
  // Give the owner the dealer role (never downgrade staff accounts).
  await admin.from("profiles").update({ role: "dealer_owner" }).eq("id", d.owner_id).in("role", ["user", "dealer_staff"]);
  await audit(admin, { actorId: user.id, action: "dealer.verify", entity: "dealer", entityId: dealerId, oldValues: { verification_status: d.verification_status }, newValues: update });
  await notifySeller(admin, d.owner_id, `${d.business_name} is verified`, `Your dealership "${d.business_name}" is now verified on ${site.name}. Your public profile: ${site.url}/dealers/${d.slug}/`);
  revalidatePath("/admin/dealers/");
  revalidatePath("/car-dealers/", "layout");
  revalidatePath(`/dealers/${d.slug}/`);
  return {};
}

export async function rejectDealer(dealerId: string, reason: string): Promise<Result> {
  const text = reason.trim();
  if (text.length < 5 || text.length > 500) return { error: "Give the dealer a reason (5 to 500 characters)." };
  let ctx;
  try { ctx = await staffClient(); } catch (e) { return { error: (e as Error).message }; }
  const { user, admin } = ctx;
  const { data: d } = await admin.from("dealers").select("id, owner_id, business_name, slug, verification_status").eq("id", dealerId).maybeSingle();
  if (!d) return { error: "Dealer not found." };
  const update = { verification_status: "rejected", verified_at: null, rejection_reason: text };
  const { error } = await admin.from("dealers").update(update).eq("id", dealerId);
  if (error) return { error: "Couldn't update the dealer." };
  await audit(admin, { actorId: user.id, action: "dealer.reject", entity: "dealer", entityId: dealerId, oldValues: { verification_status: d.verification_status }, newValues: update });
  await notifySeller(admin, d.owner_id, `Verification update for ${d.business_name}`, `We couldn't verify "${d.business_name}" yet:\n\n${text}\n\nUpdate your dealer profile to resubmit: ${site.url}/dealer-dashboard/profile/`);
  revalidatePath("/admin/dealers/");
  revalidatePath("/car-dealers/", "layout");
  revalidatePath(`/dealers/${d.slug}/`);
  return {};
}
