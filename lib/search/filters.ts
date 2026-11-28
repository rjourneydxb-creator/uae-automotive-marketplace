import { z } from "zod";

// Labels shared by filters, cards and detail pages.
export const BODY_TYPES = {
  sedan: "Sedan", suv: "SUV", hatchback: "Hatchback", coupe: "Coupe", convertible: "Convertible",
  pickup: "Pickup", van: "Van", wagon: "Wagon", crossover: "Crossover", sports: "Sports car",
  bus: "Bus", truck: "Truck", other: "Other",
} as const;
export const FUEL_TYPES = {
  petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", plug_in_hybrid: "Plug-in hybrid", electric: "Electric", other: "Other",
} as const;
export const TRANSMISSIONS = { automatic: "Automatic", manual: "Manual" } as const;
export const REGIONAL_SPECS = {
  gcc: "GCC", american: "American", japanese: "Japanese", european: "European",
  korean: "Korean", chinese: "Chinese", canadian: "Canadian", other: "Other",
} as const;
export const SORTS = {
  newest: "Newest first",
  price_asc: "Price: low to high",
  price_desc: "Price: high to low",
  year_desc: "Year: newest",
  km_asc: "Mileage: lowest",
} as const;

const key = <T extends Record<string, string>>(o: T) => z.enum(Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]);
const slug = z.string().regex(/^[a-z0-9-]{1,60}$/);
const int = (max: number) => z.coerce.number().int().min(0).max(max);

export const filtersSchema = z.object({
  q: z.string().trim().max(80).optional(),
  make: slug.optional(),
  model: slug.optional(),
  emirate: slug.optional(),
  condition: z.enum(["new", "used"]).optional(),
  body: key(BODY_TYPES).optional(),
  fuel: key(FUEL_TYPES).optional(),
  transmission: key(TRANSMISSIONS).optional(),
  spec: key(REGIONAL_SPECS).optional(),
  seller: z.enum(["private", "dealer"]).optional(),
  luxury: z.literal("1").optional(),
  price_min: int(100_000_000).optional(),
  price_max: int(100_000_000).optional(),
  year_min: int(2100).optional(),
  year_max: int(2100).optional(),
  km_max: int(10_000_000).optional(),
  sort: key(SORTS).optional(),
  page: z.coerce.number().int().min(1).max(500).optional(),
});

export type SearchFilters = z.infer<typeof filtersSchema>;
export type FilterKey = keyof SearchFilters;
export const FILTER_KEYS = Object.keys(filtersSchema.shape) as FilterKey[];

/**
 * Parse URL search params into filters. Invalid or empty values are dropped
 * one by one, so a bad parameter never breaks the whole page.
 */
export function parseFilters(params: Record<string, string | string[] | undefined>): SearchFilters {
  const out: Record<string, unknown> = {};
  for (const k of FILTER_KEYS) {
    const raw = params[k];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value === undefined || value === "") continue;
    const parsed = filtersSchema.shape[k].safeParse(value);
    if (parsed.success && parsed.data !== undefined && parsed.data !== "") out[k] = parsed.data;
  }
  return out as SearchFilters;
}

/** Serialise filters to a query string, dropping preset values and defaults. */
export function toQueryString(filters: SearchFilters, preset: SearchFilters = {}) {
  const sp = new URLSearchParams();
  for (const k of FILTER_KEYS) {
    const v = filters[k];
    if (v === undefined || v === "" || preset[k] === v) continue;
    if (k === "page" && v === 1) continue;
    if (k === "sort" && v === "newest") continue;
    sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** Count user-chosen filters beyond the page's preset (used for noindex decisions). */
export function activeFilterCount(filters: SearchFilters, preset: SearchFilters = {}) {
  return FILTER_KEYS.filter((k) => k !== "page" && k !== "sort" && filters[k] !== undefined && preset[k] !== filters[k]).length;
}

/** Expand known synonyms (e.g. "lc300" -> "land cruiser") in a free-text query. */
export function expandSynonyms(q: string, synonyms: Record<string, string>) {
  let text = ` ${q.toLowerCase().replace(/\s+/g, " ").trim()} `;
  // Longest terms first so "g wagon" wins over "g".
  for (const term of Object.keys(synonyms).sort((a, b) => b.length - a.length)) {
    text = text.split(` ${term} `).join(` ${synonyms[term]} `);
  }
  return text.trim();
}
