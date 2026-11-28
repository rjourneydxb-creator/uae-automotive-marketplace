# Launch checklist

Status as of 28 Nov 2026. Items marked **(owner)** need the site owner: a payment, an account, or a decision.

## Done in the build

- [x] Marketplace: search and filters, car pages, enquiries, sell wizard, photo upload, saved cars and searches
- [x] Moderation: admin queue for listings, reports, contact messages, users and dealers, with an audit log
- [x] Dealers: sign-up with licence upload, verification, dealer dashboard, leads, team members, directory
- [x] SEO: titles, descriptions, canonical URLs, JSON-LD, sitemaps, robots, make / model / emirate pages, guides, loan calculator
- [x] Arabic: every public page also exists under `/ar/` with right-to-left layout and a language switcher. Menus, footer, home page, search, filters, car cards and the enquiry form are translated
- [x] Row level security on every table, tested in CI on each pull request
- [x] Security headers: HSTS, nosniff, frame blocking, referrer and permissions policies
- [x] Error monitoring code (Sentry), switched on by setting a DSN
- [x] GA4 and Search Console hooks, switched on by environment variables
- [x] Daily job that expires listings after 60 days
- [x] Database audit: foreign-key indexes added; Supabase advisors reviewed (see below)

## Before going live

1. **(owner) Service role key.** Add `SUPABASE_SERVICE_ROLE_KEY` in Vercel (Settings > Environment Variables, mark it Sensitive). Enquiries, reports, contact messages, admin actions and the expiry job need it.
2. **(owner) Supabase Auth URLs.** In Supabase > Authentication > URL Configuration set Site URL to the live domain and add `https://<domain>/**` and `https://*-rjourney.vercel.app/**` as redirect URLs.
3. **(owner) First admin.** Register on the site and send your email so the account can be made admin.
4. **(owner) Brand and domain.** Pick the final name (placeholder: AutoSouq UAE), buy the domain, add it in Vercel > Domains, then set `NEXT_PUBLIC_SITE_URL`.
5. **(owner) Paid plans.** Vercel Pro (Hobby is non-commercial only) and Supabase Pro for daily backups.
6. **(owner) Staging database.** After Supabase Pro, create a second project for previews so test data never touches production.
7. **(owner) Email.** Create a Resend account, verify the domain, and set `RESEND_API_KEY`, `EMAIL_FROM` and `CONTACT_INBOX`.
8. **(owner) Sentry.** Create a free Sentry project and set `NEXT_PUBLIC_SENTRY_DSN` (optionally `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` for readable stack traces).
9. **(owner) Analytics.** Create a GA4 property and verify the domain in Search Console; set `NEXT_PUBLIC_GA_ID` and `NEXT_PUBLIC_GSC_VERIFICATION`. Submit `/sitemap.xml` in Search Console.
10. **(owner) Leaked password protection.** Turn it on in Supabase > Authentication > Policies (flagged by the security advisor).
11. **(owner) Arabic review.** Have a native speaker read the Arabic text in `lib/i18n/dictionaries.ts`, then set `NEXT_PUBLIC_INDEX_ARABIC=true` so Google can index `/ar/` pages.
12. **(owner) Legal pages.** Have the Terms and Privacy Policy reviewed for your company and UAE data law.
13. Set `IP_HASH_SALT` to a long random string and `CRON_SECRET` (already set).
14. Launch switches: `HIDE_DEMO_LISTINGS=true` and `ALLOW_INDEXING=true` on production only.

## Audit notes

- **Security advisor.** The warnings about security definer functions are expected: they are the small permission checks the database rules use (for example "is this user staff?"), and they only answer about the signed-in user. `increment_listing_view` is open to visitors on purpose so car pages can count views; the worst case is inflated view counts.
- **Performance advisor.** "Unused index" notices are normal on a new database with little traffic. The two "multiple permissive policies" notices cost a little speed on `listings` and `dealers` reads and can be merged later if those queries get slow.
- **Speed.** Static pages (home, guides, dealers, legal pages) are prerendered; search pages render on demand with cached data. Run PageSpeed Insights on the live domain after launch and check Core Web Vitals in Search Console after a few weeks of traffic.

## Not yet translated into Arabic

Dashboards, admin screens, the sell wizard, sign-in pages, guide articles and legal pages are English on both versions for now. Page titles and descriptions for search engines are English too; they can be translated once the Arabic pages are opened for indexing.
