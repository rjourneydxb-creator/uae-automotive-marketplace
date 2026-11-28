// Central brand settings. The brand name is a working placeholder until the owner picks one.
export const site = {
  name: "AutoSouq UAE",
  shortName: "AutoSouq",
  // Production sets NEXT_PUBLIC_SITE_URL; previews fall back to their own Vercel URL.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"),
  description:
    "Find new and used cars for sale in Dubai, Abu Dhabi and across the UAE. Compare prices, browse dealers and contact sellers.",
  defaultTitle: "Cars for Sale in UAE | New, Used & Luxury Cars",
  currency: "AED",
  locale: "en-AE",
} as const;

export const mainNav = [
  { key: "nav.buy", label: "Buy Cars", href: "/cars-for-sale/" },
  { key: "nav.used", label: "Used Cars", href: "/used-cars-for-sale/" },
  { key: "nav.new", label: "New Cars", href: "/new-cars-for-sale/" },
  { key: "nav.sell", label: "Sell Your Car", href: "/sell-your-car/" },
  { key: "nav.dealers", label: "Dealers", href: "/car-dealers/" },
  { key: "nav.guides", label: "Guides", href: "/car-guides/" },
] as const;
