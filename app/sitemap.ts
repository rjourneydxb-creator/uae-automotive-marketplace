import type { MetadataRoute } from "next";
import { CATEGORY_LIST } from "@/lib/search/categories";
import { site } from "@/lib/site";

// Static and category pages. Listings, makes, models, locations and dealers
// are added as partitioned sitemaps in phase 5.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...CATEGORY_LIST.map((c) => c.path), "/sell-your-car/", "/about-us/", "/contact-us/", "/terms/", "/privacy-policy/"];
  return pages.map((path) => ({ url: `${site.url}${path}`, changeFrequency: path === "/" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 }));
}
