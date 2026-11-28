// Launch switches, set as Vercel environment variables.
// Until launch, demo cars are shown (with a "Demo" badge) and search engines are kept out.

/** Hide demo listings. Set HIDE_DEMO_LISTINGS=true at launch. */
export const hideDemoListings = process.env.HIDE_DEMO_LISTINGS === "true";

/** Allow search engines to index the site. Set ALLOW_INDEXING=true on production at launch. */
export const allowIndexing = process.env.ALLOW_INDEXING === "true" && process.env.VERCEL_ENV === "production";
