import type { Metadata } from "next";
import Link from "@/components/i18n/link";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { ListingCard } from "@/components/listings/listing-card";
import { FilterForm } from "@/components/search/filter-form";
import { Pagination } from "@/components/search/pagination";
import { SortSelect } from "@/components/search/sort-select";
import { SaveSearchButton } from "@/components/search/save-search-button";
import { getEmirates, getMakes, getModels } from "@/lib/data/reference";
import { activeFilterCount, parseFilters, toQueryString, type SearchFilters } from "@/lib/search/filters";
import { searchListingsCached } from "@/lib/search/query";
import { CATEGORY_LIST, type Category } from "@/lib/search/categories";
import { site } from "@/lib/site";
import { T } from "@/components/i18n/t";
import { CategoryText } from "@/components/i18n/category-text";

type SP = Record<string, string | string[] | undefined>;

/** Merge the page's fixed preset over whatever the URL asks for. */
function resolveFilters(category: Category, sp: SP): SearchFilters {
  return { ...parseFilters(sp), ...category.preset };
}

export async function searchMetadata(category: Category, searchParams: Promise<SP>): Promise<Metadata> {
  const filters = resolveFilters(category, await searchParams);
  const extra = activeFilterCount(filters, category.preset);
  const page = filters.page ?? 1;
  // Filtered combinations are thin duplicates: keep them out of the index and point to the clean page.
  const indexable = extra === 0 && !category.noindex;
  return {
    title: page > 1 ? `${category.title} - Page ${page}` : category.title,
    description: category.description,
    alternates: { canonical: indexable && page > 1 ? `${category.path}?page=${page}` : category.path },
    robots: indexable ? undefined : { index: false, follow: true },
    openGraph: { title: category.title, description: category.description, url: category.path, siteName: site.name, type: "website" },
  };
}

function searchName(category: Category, f: SearchFilters, makes: { slug: string; name: string }[]) {
  const make = makes.find((m) => m.slug === f.make)?.name;
  const parts = [make, f.model?.replace(/-/g, " "), f.price_max ? `under AED ${f.price_max.toLocaleString("en-AE")}` : null, f.emirate ? `in ${f.emirate.replace(/-/g, " ")}` : null].filter(Boolean);
  return parts.length ? `${category.name}: ${parts.join(" ")}` : category.name;
}

export async function SearchPage({ category, searchParams, children }: { category: Category; searchParams: Promise<SP>; children?: React.ReactNode }) {
  const filters = resolveFilters(category, await searchParams);
  const [result, makes, models, emirates] = await Promise.all([searchListingsCached(JSON.stringify(filters)), getMakes(), getModels(), getEmirates()]);
  const makeSlugById = new Map(makes.map((m) => [m.id, m.slug]));
  const modelOptions = models.map((m) => ({ slug: m.slug, name: m.name, make: makeSlugById.get(m.make_id) ?? "" }));
  const hrefFor = (p: number) => `${category.path}${toQueryString({ ...filters, page: p }, category.preset)}`;
  const sortBase = `${category.path}${toQueryString({ ...filters, sort: undefined, page: undefined }, category.preset)}`;
  const related = CATEGORY_LIST.filter((c) => c.path !== category.path);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <Breadcrumbs items={category.crumbs ?? (category.path === "/cars-for-sale/" ? [{ name: category.name, href: category.path }] : [{ name: "Cars for sale", href: "/cars-for-sale/" }, { name: category.name, href: category.path }])} />
      <header className="mt-4">
        <h1 className="text-3xl font-bold tracking-tight"><CategoryText path={category.path} field="h1" fallback={category.h1} /></h1>
        <p className="mt-2 max-w-3xl text-muted-foreground"><CategoryText path={category.path} field="intro" fallback={category.intro} /></p>
      </header>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <details className="rounded-lg border p-4 lg:open:block" open>
            <summary className="cursor-pointer font-semibold lg:hidden"><T k="search.filters" /></summary>
            <div className="mt-4 lg:mt-0">
              <FilterForm action={category.path} filters={filters} preset={category.preset} makes={makes} models={modelOptions} emirates={emirates} />
            </div>
          </details>
        </aside>

        <section aria-labelledby="results-heading">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="results-heading" className="text-sm text-muted-foreground">
              {result.total.toLocaleString("en-AE")} {result.total === 1 ? <T k="search.car" /> : <T k="search.cars" />} <T k="search.found" />
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <SaveSearchButton path={category.path} query={toQueryString({ ...filters, page: undefined }, category.preset)} name={searchName(category, filters, makes)} />
              <SortSelect value={filters.sort ?? "newest"} baseHref={sortBase} />
            </div>
          </div>

          {result.listings.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed p-10 text-center">
              <p className="font-medium"><T k="search.noResults" /></p>
              <p className="mt-1 text-sm text-muted-foreground"><T k="search.noResultsHint" /></p>
              <Link href={category.path} className="mt-4 inline-block text-sm font-medium text-primary hover:underline"><T k="search.clearAll" /></Link>
            </div>
          ) : (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.listings.map((l, i) => (
                <li key={l.id}><ListingCard listing={l} priority={i < 3} /></li>
              ))}
            </ul>
          )}

          <div className="mt-8">
            <Pagination page={result.page} pageCount={result.pageCount} hrefFor={hrefFor} />
          </div>

          {children}

          <nav aria-label="Related searches" className="mt-12 border-t pt-6">
            <h2 className="font-semibold"><T k="search.popular" /></h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.path}><Link href={r.path} className="inline-block rounded-full border px-3 py-1 text-sm hover:bg-muted"><CategoryText path={r.path} field="name" fallback={r.name} /></Link></li>
              ))}
            </ul>
          </nav>
        </section>
      </div>
    </div>
  );
}
