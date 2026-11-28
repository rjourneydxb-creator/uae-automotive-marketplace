// Supported languages. English URLs have no prefix; Arabic URLs start with /ar/.
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function dirFor(locale: Locale) {
  return locale === "ar" ? "rtl" : "ltr";
}

// Paths that live outside the translated public site (accounts, dashboards, APIs, SEO files).
export const UNLOCALIZED_PREFIXES = [
  "/dashboard", "/dealer-dashboard", "/admin", "/api", "/auth",
  "/login", "/register", "/reset-password", "/update-password",
  "/sitemap", "/listings-sitemap", "/robots", "/_next", "/monitoring",
];

export function isLocalizable(pathname: string) {
  return !UNLOCALIZED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`) || pathname.startsWith(`${p}.`));
}

/** Adds the /ar prefix to an internal public path when the page is in Arabic. */
export function localizePath(href: string, locale: Locale) {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//")) return href;
  if (href === "/ar" || href.startsWith("/ar/")) return href;
  if (!isLocalizable(href.split(/[?#]/)[0])) return href;
  return href === "/" ? "/ar/" : `/ar${href}`;
}

/** Removes the /ar prefix, giving the English path. */
export function stripLocale(pathname: string) {
  if (pathname === "/ar" || pathname === "/ar/") return "/";
  return pathname.startsWith("/ar/") ? pathname.slice(3) : pathname;
}
