import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Phase 1: static pages only. Listings, makes, models, locations and dealers
// are added as partitioned sitemaps in phase 5.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/"].map((path) => ({ url: `${site.url}${path}`, changeFrequency: "daily", priority: 1 }));
}
