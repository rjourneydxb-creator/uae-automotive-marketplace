import "server-only";
import { getEmirates, getMakes, getModels } from "@/lib/data/reference";
import { getFacets, MIN_INDEXABLE } from "@/lib/data/facets";
import type { Category } from "./categories";

export type LandingLink = { href: string; name: string; count: number };
export type Landing = { category: Category; links: { title: string; items: LandingLink[] }[] };

/** Build a make / model / emirate landing page from reference data and live counts. */
export async function resolveLanding(p: { make?: string; model?: string; emirate?: string; usedOnly?: boolean }): Promise<Landing | null> {
  const [makes, models, emirates, facets] = await Promise.all([getMakes(), getModels(), getEmirates(), getFacets()]);

  if (p.usedOnly && p.emirate) {
    const e = emirates.find((x) => x.slug === p.emirate);
    if (!e) return null;
    const count = facets.usedEmirate[e.id] ?? 0;
    return {
      category: {
        path: `/used-cars-for-sale/${e.slug}/`,
        name: `Used cars in ${e.name}`,
        h1: `Used Cars for Sale in ${e.name}`,
        title: `Used Cars for Sale in ${e.name} | Pre-Owned Cars`,
        description: `Browse used cars for sale in ${e.name} from private sellers and dealers. Compare prices, mileage and GCC spec cars.`,
        intro: `Pre-owned cars currently listed in ${e.name}. Filter by make, budget, year and mileage, then contact the seller directly.`,
        preset: { condition: "used", emirate: e.slug },
        crumbs: [{ name: "Used cars", href: "/used-cars-for-sale/" }, { name: e.name, href: `/used-cars-for-sale/${e.slug}/` }],
        noindex: count < MIN_INDEXABLE,
      },
      links: [{ title: "Used cars in other emirates", items: emirates.filter((x) => x.id !== e.id).map((x) => ({ href: `/used-cars-for-sale/${x.slug}/`, name: x.name, count: facets.usedEmirate[x.id] ?? 0 })) }],
    };
  }

  const make = makes.find((m) => m.slug === p.make);
  if (!make) return null;
  const makeModels = models.filter((m) => m.make_id === make.id);

  if (!p.model) {
    const count = facets.make[make.id] ?? 0;
    return {
      category: {
        path: `/cars-for-sale/${make.slug}/`,
        name: `${make.name} cars`,
        h1: `${make.name} Cars for Sale in the UAE`,
        title: `${make.name} Cars for Sale in UAE | New & Used ${make.name}`,
        description: `Find new and used ${make.name} cars for sale in Dubai, Abu Dhabi and across the UAE. Compare prices, years and mileage.`,
        intro: `Every ${make.name} currently listed by private sellers and dealers in the UAE. Pick a model below or use the filters.`,
        preset: { make: make.slug },
        crumbs: [{ name: "Cars for sale", href: "/cars-for-sale/" }, { name: make.name, href: `/cars-for-sale/${make.slug}/` }],
        noindex: count < MIN_INDEXABLE,
      },
      links: [{
        title: `${make.name} models`,
        items: makeModels.map((m) => ({ href: `/cars-for-sale/${make.slug}/${m.slug}/`, name: `${make.name} ${m.name}`, count: facets.model[m.id] ?? 0 }))
          .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
      }],
    };
  }

  const model = makeModels.find((m) => m.slug === p.model);
  if (!model) return null;
  const full = `${make.name} ${model.name}`;
  const emirateLinks = emirates.map((e) => ({ href: `/cars-for-sale/${make.slug}/${model.slug}/${e.slug}/`, name: `${full} in ${e.name}`, count: facets.modelEmirate[`${model.id}:${e.id}`] ?? 0 }));

  if (!p.emirate) {
    const count = facets.model[model.id] ?? 0;
    return {
      category: {
        path: `/cars-for-sale/${make.slug}/${model.slug}/`,
        name: full,
        h1: `${full} for Sale in the UAE`,
        title: `${full} for Sale in UAE | New & Used ${full}`,
        description: `Browse new and used ${full} cars for sale across the UAE. Compare prices, trims, years and mileage, and contact sellers directly.`,
        intro: `All ${full} listings from private sellers and dealers across the UAE.`,
        preset: { make: make.slug, model: model.slug },
        crumbs: [{ name: "Cars for sale", href: "/cars-for-sale/" }, { name: make.name, href: `/cars-for-sale/${make.slug}/` }, { name: model.name, href: `/cars-for-sale/${make.slug}/${model.slug}/` }],
        noindex: count < MIN_INDEXABLE,
      },
      links: [{ title: `${full} by emirate`, items: emirateLinks }],
    };
  }

  const emirate = emirates.find((e) => e.slug === p.emirate);
  if (!emirate) return null;
  const count = facets.modelEmirate[`${model.id}:${emirate.id}`] ?? 0;
  return {
    category: {
      path: `/cars-for-sale/${make.slug}/${model.slug}/${emirate.slug}/`,
      name: `${full} in ${emirate.name}`,
      h1: `${full} for Sale in ${emirate.name}`,
      title: `${full} for Sale in ${emirate.name}`,
      description: `Find ${full} cars for sale in ${emirate.name}. Compare prices and mileage from private sellers and dealers.`,
      intro: `${full} listings located in ${emirate.name}.`,
      preset: { make: make.slug, model: model.slug, emirate: emirate.slug },
      crumbs: [
        { name: "Cars for sale", href: "/cars-for-sale/" }, { name: make.name, href: `/cars-for-sale/${make.slug}/` },
        { name: model.name, href: `/cars-for-sale/${make.slug}/${model.slug}/` }, { name: emirate.name, href: `/cars-for-sale/${make.slug}/${model.slug}/${emirate.slug}/` },
      ],
      noindex: count < MIN_INDEXABLE,
    },
    links: [{ title: `${full} in other emirates`, items: emirateLinks.filter((l) => !l.href.endsWith(`/${emirate.slug}/`)) }],
  };
}
