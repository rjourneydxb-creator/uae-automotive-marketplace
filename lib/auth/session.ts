import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "user" | "dealer_owner" | "dealer_staff" | "moderator" | "admin";

/** Data access layer: the one place that resolves the signed-in user and their profile. */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role, language, status")
    .eq("id", userId)
    .maybeSingle();

  return { id: userId, email: (data.claims.email as string | undefined) ?? null, profile };
});

export async function requireUser(next = "/dashboard/") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login/?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireRole(roles: AppRole[]) {
  const user = await requireUser();
  const role = (user.profile?.role ?? "user") as AppRole;
  if (!roles.includes(role)) redirect("/dashboard/");
  return user;
}

/** Moderators and admins. Admin-only actions check the role again. */
export async function requireStaff(next = "/admin/") {
  const user = await requireUser(next);
  const role = user.profile?.role;
  if (role !== "admin" && role !== "moderator") redirect("/dashboard/");
  return user;
}
