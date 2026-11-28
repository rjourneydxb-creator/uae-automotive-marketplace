import { Breadcrumbs } from "@/components/layout/breadcrumbs";

export function ProsePage({ title, path, updated, children }: { title: string; path: string; updated?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumbs items={[{ name: title, href: path }]} />
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{title}</h1>
      {updated && <p className="mt-1 text-sm text-muted-foreground">Last updated {updated}</p>}
      <div className="prose-content mt-6 space-y-4 text-muted-foreground [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5 [&_a]:text-primary [&_a]:underline">
        {children}
      </div>
    </div>
  );
}
