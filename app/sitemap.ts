import type { MetadataRoute } from "next";
import { CATEGORY_LIST } from "@/lib/search/categories";
import { getVerifiedDealers } from "@/lib/data/dealers";
import { site } from "@/lib/site";

export const revalidate = 3600;

// Static, category and dealer pages. Listings, makes, models and locations
// are added as partitioned sitemaps in phase 5.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["/", ...CATEGORY_LIST.map((c) => c.path), "/car-dealers/", "/sell-your-car/", "/dealer-register/", "/about-us/", "/contact-us/", "/terms/", "/privacy-policy/"];
  const dealers = (await getVerifiedDealers()).map((d) => `/dealers/${d.slug}/`);
  return [...pages, ...dealers].map((path) => ({ url: `${site.url}${path}`, changeFrequency: path === "/" ? "daily" : "weekly", priority: path === "/" ? 1 : 0.7 }));
}
