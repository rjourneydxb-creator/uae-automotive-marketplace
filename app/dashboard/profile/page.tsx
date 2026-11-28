import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser("/dashboard/profile/");
  const supabase = await createClient();
  const { data: p } = await supabase.from("profiles").select("full_name, phone, whatsapp").eq("id", user.id).maybeSingle();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="text-sm text-muted-foreground">Signed in as {user.email}. <Link href="/update-password/" className="underline">Change password</Link></p>
      <ProfileForm initial={{ full_name: p?.full_name ?? "", phone: p?.phone ?? "", whatsapp: p?.whatsapp ?? "" }} />
    </div>
  );
}
