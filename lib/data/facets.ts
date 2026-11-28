import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { hasSupabaseEnv } from "@/lib/env";
import { hideDemoListings } from "@/lib/flags";
import { getLocations } from "@/lib/data/reference";

/** A landing page is indexed only with at least this many live cars. */
export const MIN_INDEXABLE = 3;

export type Facets = {
  make: Record<number, number>;
  model: Record<number, number>;
  /** "modelId:emirateId" */
  modelEmirate: Record<string, number>;
  /** used cars per emirate id */
  usedEmirate: Record<number, number>;
  total: number;
};

/** Live-inventory counts used for internal links, noindex rules and sitemaps. */
export const getFacets = unstable_cache(
  async (): Promise<Facets> => {
    const out: Facets = { make: {}, model: {}, modelEmirate: {}, usedEmirate: {}, total: 0 };
    if (!hasSupabaseEnv()) return out;
    const locations = await getLocations();
    const emirateOf = new Map(locations.map((l) => [l.id, l.parent_id ?? l.id]));
    const db = createPublicClient();
    for (let from = 0; from < 50_000; from += 1000) {
      let q = db.from("listings").select("make_id, model_id, location_id, condition").eq("status", "published").range(from, from + 999);
      if (hideDemoListings) q = q.eq("is_demo", false);
      const { data, error } = await q;
      if (error) throw error;
      for (const l of data ?? []) {
        out.total++;
        out.make[l.make_id] = (out.make[l.make_id] ?? 0) + 1;
        out.model[l.model_id] = (out.model[l.model_id] ?? 0) + 1;
        const em = l.location_id ? emirateOf.get(l.location_id) : undefined;
        if (em) {
          const k = `${l.model_id}:${em}`;
          out.modelEmirate[k] = (out.modelEmirate[k] ?? 0) + 1;
          if (l.condition === "used") out.usedEmirate[em] = (out.usedEmirate[em] ?? 0) + 1;
        }
      }
      if ((data?.length ?? 0) < 1000) break;
    }
    return out;
  },
  ["inventory-facets"],
  { revalidate: 3600, tags: ["facets"] },
);
