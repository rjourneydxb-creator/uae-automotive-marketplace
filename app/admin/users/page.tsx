import { requireStaff } from "@/lib/auth/session";
import { staffDb } from "@/lib/data/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { UserControls } from "@/components/admin/small-actions";

export const metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireStaff();
  const db = await staffDb();
  const { data: profiles } = await db.from("profiles").select("id, full_name, phone, role, status, created_at").order("created_at", { ascending: false }).limit(200);

  // Emails live in auth.users, readable only with the service role.
  const emails = new Map<string, string>();
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const { data } = await createAdminClient().auth.admin.listUsers({ perPage: 200 });
    data?.users.forEach((u) => u.email && emails.set(u.id, u.email));
  }
  const isAdmin = me.profile?.role === "admin";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      {!isAdmin && <p className="text-sm text-muted-foreground">Only admins can change roles or suspend accounts.</p>}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left"><tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Joined</th><th className="p-3">Role and status</th></tr></thead>
          <tbody className="divide-y">
            {(profiles ?? []).map((p) => (
              <tr key={p.id}>
                <td className="p-3">{p.full_name ?? "-"}{p.id === me.id && <span className="text-muted-foreground"> (you)</span>}</td>
                <td className="p-3">{emails.get(p.id) ?? "-"}</td>
                <td className="p-3 whitespace-nowrap">{new Date(p.created_at).toLocaleDateString("en-GB")}</td>
                <td className="p-3"><UserControls id={p.id} role={p.role} status={p.status} canEdit={isAdmin && p.id !== me.id} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
