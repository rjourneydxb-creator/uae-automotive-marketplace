import type { MetadataRoute } from "next";
import { CATEGORY_LIST } from "@/lib/search/categories";
import { getVerifiedDealers } from "@/lib/data/dealers";
import { getFacets, MIN_INDEXABLE } from "@/lib/data/facets";
import { getEmirates, getMakes, getModels } from "@/lib/data/reference";
import { GUIDE_CATEGORIES, GUIDES, guidePath } from "@/lib/guides";
import { site } from "@/lib/site";

export const revalidate = 3600;

// Pages, categories, guides, dealers and landing pages with enough cars.
// Individual cars are in /listings-sitemap/sitemap.xml.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [dealers, facets, makes, models, emirates] = await Promise.all([getVerifiedDealers(), getFacets(), getMakes(), getModels(), getEmirates()]);
  const makeSlug = new Map(makes.map((m) => [m.id, m.slug]));

  const pages = [
    "/", ...CATEGORY_LIST.map((c) => c.path), "/car-dealers/", "/sell-your-car/", "/dealer-register/", "/car-loan-calculator/",
    "/car-guides/", ...Object.keys(GUIDE_CATEGORIES).map((c) => `/car-guides/${c}/`), ...GUIDES.map(guidePath),
    "/about-us/", "/contact-us/", "/terms/", "/privacy-policy/",
  ];
  const landing = [
    ...makes.filter((m) => (facets.make[m.id] ?? 0) >= MIN_INDEXABLE).map((m) => `/cars-for-sale/${m.slug}/`),
    ...models.filter((m) => (facets.model[m.id] ?? 0) >= MIN_INDEXABLE).map((m) => `/cars-for-sale/${makeSlug.get(m.make_id)}/${m.slug}/`),
    ...models.flatMap((m) => emirates.filter((e) => (facets.modelEmirate[`${m.id}:${e.id}`] ?? 0) >= MIN_INDEXABLE).map((e) => `/cars-for-sale/${makeSlug.get(m.make_id)}/${m.slug}/${e.slug}/`)),
    ...emirates.filter((e) => (facets.usedEmirate[e.id] ?? 0) >= MIN_INDEXABLE).map((e) => `/used-cars-for-sale/${e.slug}/`),
  ];
  const dealerPages = dealers.map((d) => `/dealers/${d.slug}/`);

  return [...pages, ...landing, ...dealerPages].map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : landing.includes(path) ? 0.8 : 0.6,
  }));
}
