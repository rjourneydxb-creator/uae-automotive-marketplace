import { notFound } from "next/navigation";
import { dirFor, isLocale, LOCALES } from "@/lib/i18n/config";

// English is served without a prefix (the proxy rewrites "/x/" to "/en/x/"); Arabic lives under /ar/.
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dir = dirFor(locale);
  return (
    <div lang={locale} dir={dir} className="flex min-h-full flex-1 flex-col">
      {locale !== "en" && (
        // Keep the <html> element in step so browsers and screen readers pick the right language.
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(locale)};document.documentElement.dir=${JSON.stringify(dir)};` }} />
      )}
      {children}
    </div>
  );
}
