import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";
import { listingPath } from "@/lib/listings";
import { site } from "@/lib/site";

export const revalidate = 3600;

// Live, real (non-demo) cars. One file holds up to 50,000 URLs; split by id when the site grows past that.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!hasSupabaseEnv()) return [];
  const db = createPublicClient();
  const out: MetadataRoute.Sitemap = [];
  for (let from = 0; from < 50_000; from += 1000) {
    const { data, error } = await db
      .from("listings")
      .select("slug, public_id, condition, updated_at")
      .eq("status", "published")
      .eq("is_demo", false)
      .order("public_id")
      .range(from, from + 999);
    if (error) throw error;
    for (const l of data ?? []) out.push({ url: `${site.url}${listingPath(l as { slug: string; public_id: number; condition: "new" | "used" })}`, lastModified: l.updated_at, changeFrequency: "daily", priority: 0.7 });
    if ((data?.length ?? 0) < 1000) break;
  }
  return out;
}
