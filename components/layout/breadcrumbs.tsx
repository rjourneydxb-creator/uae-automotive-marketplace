import Link from "@/components/i18n/link";
import { site } from "@/lib/site";
import { JsonLd } from "@/components/seo/json-ld";
import { T } from "@/components/i18n/t";
import { CategoryText } from "@/components/i18n/category-text";

export type Crumb = { name: string; href: string };

// The home crumb and the fixed category crumbs follow the page language; other names come from data.
function label(c: Crumb, i: number) {
  if (i === 0) return <T k="nav.home" />;
  return <CategoryText path={c.href} field="name" fallback={c.name} />;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-1">
          {all.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1">
              {i > 0 && <span aria-hidden>/</span>}
              {i === all.length - 1 ? <span aria-current="page" className="text-foreground">{label(c, i)}</span> : <Link href={c.href} className="hover:underline">{label(c, i)}</Link>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href}` })),
        }}
      />
    </>
  );
}
