"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { getMyDealer } from "@/lib/data/dealers";
import { dealerSchema, inviteSchema } from "@/lib/validation/dealer";
import type { ActionState } from "@/lib/validation/enquiry";

function ownPath(path: string | null, uid: string) {
  // Uploaded files must sit in the uploader's own folder (storage policies enforce the same).
  return path && path.startsWith(`${uid}/`) && !path.includes("..") ? path : null;
}

export async function registerDealer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/dealer-register/");
  if (user.profile?.status && user.profile.status !== "active") return { error: "Your account is suspended." };
  const parsed = dealerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, error: "Please fix the highlighted fields." };
  const d = parsed.data;
  const licence = ownPath(d.licence_doc_path, user.id);
  if (!licence) return { fieldErrors: { licence_doc_path: ["Upload a copy of your trade licence"] } };

  if (await getMyDealer()) return { error: "You already belong to a dealer account." };

  const supabase = await createClient();
  const base = d.business_name;
  let slug = base;
  for (let i = 0; i < 5; i++) {
    const { error } = await supabase.from("dealers").insert({
      ...d,
      licence_doc_path: licence,
      logo_path: ownPath(d.logo_path, user.id),
      owner_id: user.id,
      slug,
      verification_status: "submitted",
    });
    if (!error) break;
    if (error.code === "23505" && i < 4) { slug = `${base}-${Math.floor(Math.random() * 900 + 100)}`; continue; }
    return { error: "Couldn't create the dealer account. Please try again." };
  }
  revalidatePath("/dealer-dashboard/", "layout");
  redirect("/dealer-dashboard/");
}

export async function updateDealer(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser("/dealer-dashboard/profile/");
  const mine = await getMyDealer();
  if (!mine || mine.role === "sales") return { error: "Only the owner or a manager can edit the dealer profile." };
  const parsed = dealerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, error: "Please fix the highlighted fields." };
  const d = parsed.data;
  const licence = d.licence_doc_path === mine.dealer.licence_doc_path ? d.licence_doc_path : ownPath(d.licence_doc_path, user.id);
  const logo = d.logo_path === mine.dealer.logo_path ? d.logo_path : ownPath(d.logo_path, user.id);
  const resubmit = mine.dealer.verification_status === "rejected" || mine.dealer.verification_status === "unverified";

  const supabase = await createClient();
  const { error } = await supabase
    .from("dealers")
    .update({ ...d, licence_doc_path: licence, logo_path: logo, ...(resubmit ? { verification_status: "submitted" } : {}) })
    .eq("id", mine.dealer.id);
  if (error) return { error: "Couldn't save the profile." };
  revalidatePath("/dealer-dashboard/", "layout");
  revalidatePath(`/dealers/${mine.dealer.slug}/`);
  return { ok: true };
}

export async function inviteMember(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireUser("/dealer-dashboard/team/");
  const mine = await getMyDealer();
  if (!mine || mine.role === "sales") return { error: "Only the owner or a manager can invite people." };
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { count } = await supabase.from("dealer_members").select("id", { count: "exact", head: true }).eq("dealer_id", mine.dealer.id).neq("status", "removed");
  if ((count ?? 0) >= 25) return { error: "You can have up to 25 team members." };
  const { data: existing } = await supabase.from("dealer_members").select("id").eq("dealer_id", mine.dealer.id).ilike("invited_email", parsed.data.email).neq("status", "removed").maybeSingle();
  if (existing) return { error: "That email has already been invited." };
  const { error } = await supabase.from("dealer_members").insert({ dealer_id: mine.dealer.id, invited_email: parsed.data.email, staff_role: parsed.data.staff_role, status: "invited" });
  if (error) return { error: "Couldn't send the invitation." };
  revalidatePath("/dealer-dashboard/team/");
  return { ok: true };
}

export async function removeMember(memberId: string): Promise<{ error?: string }> {
  await requireUser("/dealer-dashboard/team/");
  const mine = await getMyDealer();
  if (!mine || mine.role === "sales") return { error: "Only the owner or a manager can remove people." };
  const supabase = await createClient();
  const { error } = await supabase.from("dealer_members").delete().eq("id", memberId).eq("dealer_id", mine.dealer.id).neq("staff_role", "owner");
  if (error) return { error: "Couldn't remove this person." };
  revalidatePath("/dealer-dashboard/team/");
  return {};
}

export async function setMemberRole(memberId: string, role: "manager" | "sales"): Promise<{ error?: string }> {
  await requireUser("/dealer-dashboard/team/");
  const mine = await getMyDealer();
  if (!mine || mine.role === "sales") return { error: "Only the owner or a manager can change roles." };
  if (role !== "manager" && role !== "sales") return { error: "Unknown role." };
  const supabase = await createClient();
  const { error } = await supabase.from("dealer_members").update({ staff_role: role }).eq("id", memberId).eq("dealer_id", mine.dealer.id).neq("staff_role", "owner");
  if (error) return { error: "Couldn't change the role." };
  revalidatePath("/dealer-dashboard/team/");
  return {};
}

export async function saveLeadNotes(leadId: string, notes: string): Promise<{ error?: string }> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ notes: notes.slice(0, 2000) }).eq("id", leadId);
  if (error) return { error: "Couldn't save the note." };
  revalidatePath("/dealer-dashboard/leads/");
  return {};
}
