import { NextResponse } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";

// Counts one view of a published listing. Called once per page load by the car page.
export async function POST(_req: Request, ctx: RouteContext<"/api/listings/[id]/view">) {
  const { id } = await ctx.params;
  if (!hasSupabaseEnv() || !/^[0-9a-f-]{36}$/.test(id)) return new NextResponse(null, { status: 204 });
  await createPublicClient().rpc("increment_listing_view", { p_listing_id: id });
  return new NextResponse(null, { status: 204 });
}
