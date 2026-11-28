"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/session";
import { listingFormToObject, listingSchema, profileSchema } from "@/lib/validation/listing";
import { ACTION_TARGET, allowedActions, type ListingStatus, type SellerAction } from "@/lib/listing-status";
import { listingPath } from "@/lib/listings";
import type { ActionState } from "@/lib/validation/enquiry";

async function activeUser() {
  const user = await requireUser();
  if (user.profile?.status && user.profile.status !== "active") {
    throw new Error("Your account is suspended. Contact us if you think this is a mistake.");
  }
  return user;
}

function friendly(error: { message: string } | null) {
  if (!error) return "Something went wrong. Please try again.";
  if (error.message.includes("does not belong to make")) return "That model doesn't match the make you chose.";
  if (error.message.includes("Status change")) return "That action isn't available for this listing right now.";
  if (error.message.includes("not a member of this dealer")) return "You're not a member of that dealer account.";
  return "Something went wrong. Please try again.";
}

export async function saveListing(_prev: ActionState, formData: FormData): Promise<ActionState> {
  let user;
  try { user = await activeUser(); } catch (e) { return { error: (e as Error).message }; }

  const parsed = listingSchema.safeParse(listingFormToObject(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, error: "Please fix the highlighted fields." };
  const { features, ...fields } = parsed.data;
  const id = (formData.get("id") as string) || null;
  const supabase = await createClient();

  // The database checks that the user is an active member of this dealer.
  const rawDealer = formData.get("dealer_id");
  const dealerId = typeof rawDealer === "string" && /^[0-9a-f-]{36}$/.test(rawDealer) ? rawDealer : null;
  let listingId = id;
  if (id) {
    const { error } = await supabase.from("listings").update({ ...fields, title: "" }).eq("id", id);
    if (error) return { error: friendly(error) };
  } else {
    const { data, error } = await supabase
      .from("listings")
      .insert({ ...fields, title: "", slug: "x", seller_id: user.id, status: "draft", dealer_id: dealerId })
      .select("id")
      .single();
    if (error || !data) return { error: friendly(error) };
    listingId = data.id;
  }

  // Replace the feature list.
  await supabase.from("listing_features").delete().eq("listing_id", listingId!);
  if (features.length) {
    const { error } = await supabase.from("listing_features").insert([...new Set(features)].map((feature_id) => ({ listing_id: listingId!, feature_id })));
    if (error) return { error: friendly(error) };
  }

  revalidatePath("/dashboard/listings/");
  redirect(id ? `/dashboard/listings/${listingId}/` : `/dashboard/listings/${listingId}/photos/`);
}

export async function listingAction(listingId: string, action: SellerAction): Promise<{ error?: string }> {
  try { await activeUser(); } catch (e) { return { error: (e as Error).message }; }
  const supabase = await createClient();
  const { data: listing } = await supabase
    .from("listings")
    .select("id, status, published_at, slug, public_id, condition, images:listing_images(id)")
    .eq("id", listingId)
    .maybeSingle();
  if (!listing) return { error: "Listing not found." };
  if (!allowedActions(listing.status as ListingStatus, Boolean(listing.published_at)).includes(action)) {
    return { error: "That action isn't available for this listing right now." };
  }

  if (action === "delete") {
    const { error } = await supabase.from("listings").delete().eq("id", listingId);
    if (error) return { error: friendly(error) };
  } else {
    if ((action === "submit" || action === "renew") && (listing.images?.length ?? 0) === 0) {
      return { error: "Add at least one photo before submitting." };
    }
    const { error } = await supabase.from("listings").update({ status: ACTION_TARGET[action] }).eq("id", listingId);
    if (error) return { error: friendly(error) };
  }

  revalidatePath("/dashboard/listings/");
  if (listing.status === "published" || action === "resume") revalidatePath(listingPath(listing as { slug: string; public_id: number; condition: "new" | "used" }));
  return {};
}

export async function updateLeadStatus(leadId: string, status: string): Promise<{ error?: string }> {
  await requireUser();
  const allowed = ["new", "contacted", "qualified", "viewing_scheduled", "negotiating", "won", "lost", "spam"];
  if (!allowed.includes(status)) return { error: "Unknown status." };
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ status }).eq("id", leadId);
  if (error) return { error: "Couldn't update the enquiry." };
  revalidatePath("/dashboard/enquiries/");
  return {};
}

export async function toggleSaved(listingId: string): Promise<{ saved?: boolean; error?: string; signIn?: boolean }> {
  const { getCurrentUser } = await import("@/lib/auth/session");
  const user = await getCurrentUser();
  if (!user) return { signIn: true };
  const supabase = await createClient();
  const { data: existing } = await supabase.from("saved_listings").select("listing_id").eq("listing_id", listingId).eq("user_id", user.id).maybeSingle();
  if (existing) {
    await supabase.from("saved_listings").delete().eq("listing_id", listingId).eq("user_id", user.id);
    revalidatePath("/dashboard/saved/");
    return { saved: false };
  }
  const { error } = await supabase.from("saved_listings").insert({ listing_id: listingId, user_id: user.id });
  if (error) return { error: "Couldn't save this car." };
  revalidatePath("/dashboard/saved/");
  return { saved: true };
}

export async function saveSearch(path: string, query: string, name: string): Promise<{ ok?: boolean; error?: string; signIn?: boolean }> {
  const { getCurrentUser } = await import("@/lib/auth/session");
  const user = await getCurrentUser();
  if (!user) return { signIn: true };
  if (!/^\/[a-z0-9-]+\/$/.test(path) || query.length > 500) return { error: "Invalid search." };
  const supabase = await createClient();
  const { count } = await supabase.from("search_alerts").select("id", { count: "exact", head: true }).eq("user_id", user.id);
  if ((count ?? 0) >= 20) return { error: "You can keep up to 20 saved searches." };
  const { error } = await supabase.from("search_alerts").insert({ user_id: user.id, name: name.slice(0, 120), filters: { path, query } });
  if (error) return { error: "Couldn't save this search." };
  revalidatePath("/dashboard/searches/");
  return { ok: true };
}

export async function deleteSavedSearch(id: string) {
  const user = await requireUser();
  const supabase = await createClient();
  await supabase.from("search_alerts").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/dashboard/searches/");
}

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: "Couldn't save your profile." };
  revalidatePath("/dashboard/", "layout");
  return { ok: true };
}
