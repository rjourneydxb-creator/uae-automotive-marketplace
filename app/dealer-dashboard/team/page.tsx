import { getMyDealer } from "@/lib/data/dealers";
import { createClient } from "@/lib/supabase/server";
import { InviteForm, MemberControls } from "@/components/dealer/team";

export const metadata = { title: "Team" };

const ROLE_LABEL = { owner: "Owner", manager: "Manager", sales: "Sales" } as const;

export default async function TeamPage() {
  const mine = (await getMyDealer())!;
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("dealer_members")
    .select("id, user_id, invited_email, staff_role, status, created_at, profile:profiles(full_name)")
    .eq("dealer_id", mine.dealer.id)
    .neq("status", "removed")
    .order("created_at");
  const canManage = mine.role !== "sales";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Team</h1>
      <p className="text-sm text-muted-foreground">Managers can add cars, handle leads and invite people. Sales staff can add cars and handle leads.</p>
      {canManage && <div className="rounded-lg border p-4"><InviteForm /></div>}
      <ul className="divide-y rounded-lg border">
        {(members ?? []).map((m) => {
          const profile = m.profile as unknown as { full_name: string | null } | null;
          return (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{profile?.full_name ?? m.invited_email ?? "Team member"}</p>
                <p className="text-xs text-muted-foreground">{m.status === "invited" ? `Invited · ${m.invited_email}` : ROLE_LABEL[m.staff_role as keyof typeof ROLE_LABEL]}</p>
              </div>
              {canManage && m.staff_role !== "owner" ? <MemberControls id={m.id} role={m.staff_role as "manager" | "sales"} /> : <span className="text-sm text-muted-foreground">{ROLE_LABEL[m.staff_role as keyof typeof ROLE_LABEL]}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
