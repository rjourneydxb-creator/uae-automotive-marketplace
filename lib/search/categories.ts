import type { SearchFilters } from "./filters";

export type Category = {
  path: string;
  name: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  preset: SearchFilters;
  /** Breadcrumbs after Home; defaults to Cars for sale > name. */
  crumbs?: { name: string; href: string }[];
  /** Keep the page out of the index (e.g. too few cars). */
  noindex?: boolean;
};

const c = (path: string, name: string, h1: string, title: string, description: string, intro: string, preset: SearchFilters = {}): Category =>
  ({ path, name, h1, title, description, intro, preset });

export const CATEGORIES = {
  all: c("/cars-for-sale/", "Cars for sale", "Cars for Sale in the UAE", "Cars for Sale in UAE | New & Used Cars",
    "Browse new and used cars for sale across Dubai, Abu Dhabi, Sharjah and every emirate. Filter by make, price, year and spec.",
    "Every car currently listed by private sellers and dealers across the seven emirates. Use the filters to narrow down by make, budget, year, mileage or regional spec."),
  used: c("/used-cars-for-sale/", "Used cars", "Used Cars for Sale in the UAE", "Used Cars for Sale in UAE | Pre-Owned Cars",
    "Find used cars for sale in the UAE from private sellers and dealers. Compare prices, mileage and GCC spec cars.",
    "Pre-owned cars from private sellers and dealers. Check the mileage, service history and regional spec before you contact the seller.", { condition: "used" }),
  new: c("/new-cars-for-sale/", "New cars", "New Cars for Sale in the UAE", "New Cars for Sale in UAE | Latest Models",
    "Browse brand new cars for sale in the UAE from dealers. Compare the latest models, prices and specs.",
    "Brand new, zero-kilometre cars offered by dealers across the UAE.", { condition: "new" }),
  luxury: c("/luxury-cars-for-sale/", "Luxury cars", "Luxury Cars for Sale in the UAE", "Luxury Cars for Sale in UAE | Premium & Exotic Cars",
    "Browse luxury and exotic cars for sale in the UAE, from Mercedes-Benz and BMW to Rolls-Royce, Lamborghini and Ferrari.",
    "Premium, performance and exotic brands, new and used.", { luxury: "1" }),
  electric: c("/electric-cars-for-sale/", "Electric cars", "Electric Cars for Sale in the UAE", "Electric Cars for Sale in UAE | EVs",
    "Find electric cars for sale in the UAE. Compare EV prices, range and models from Tesla, BYD, Polestar and more.",
    "Fully electric vehicles from private sellers and dealers.", { fuel: "electric" }),
  suv: c("/suv-cars-for-sale/", "SUVs", "SUVs for Sale in the UAE", "SUV Cars for Sale in UAE | New & Used SUVs",
    "Browse new and used SUVs for sale in the UAE. Compare family SUVs, 4x4s and luxury SUVs across every emirate.",
    "Family SUVs, off-roaders and luxury 4x4s across the UAE.", { body: "suv" }),
  gcc: c("/gcc-spec-cars-for-sale/", "GCC spec cars", "GCC Spec Cars for Sale in the UAE", "GCC Spec Cars for Sale in UAE",
    "Find GCC specification cars for sale in the UAE, built for the region's climate with local warranty support.",
    "Cars built to GCC specification for the region, usually with stronger cooling and local dealer support.", { spec: "gcc" }),
  under50k: c("/used-cars-under-50000-aed/", "Used cars under AED 50,000", "Used Cars Under AED 50,000 in the UAE", "Used Cars Under AED 50,000 in UAE | Affordable Cars",
    "Browse affordable used cars under AED 50,000 in the UAE. Compare budget-friendly sedans, hatchbacks and SUVs.",
    "Affordable used cars priced at AED 50,000 or less.", { condition: "used", price_max: 50000 }),
} satisfies Record<string, Category>;

export const CATEGORY_LIST: Category[] = Object.values(CATEGORIES);
