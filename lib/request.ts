import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** A salted hash of the caller's IP: enough to rate limit, without storing the address. */
export async function getIpHash() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.IP_HASH_SALT ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "local";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
