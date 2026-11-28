import "server-only";
import { createClient } from "@/lib/supabase/server";

/**
 * Admin pages read with the signed-in staff member's own session: RLS gives
 * staff read access, so reads work even before the service-role key is set.
 */
export async function staffDb() {
  return createClient();
}
