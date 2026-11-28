import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function audit(
  admin: SupabaseClient,
  entry: { actorId: string; action: string; entity: string; entityId: string; oldValues?: unknown; newValues?: unknown },
) {
  await admin.from("audit_logs").insert({
    actor_id: entry.actorId,
    action: entry.action,
    entity: entry.entity,
    entity_id: entry.entityId,
    old_values: entry.oldValues ?? null,
    new_values: entry.newValues ?? null,
  });
}
