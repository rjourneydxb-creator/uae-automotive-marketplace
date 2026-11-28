import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { deleteSavedSearch } from "@/app/dashboard/listings/actions";

export const metadata = { title: "Saved searches" };

export default async function SearchesPage() {
  const user = await requireUser("/dashboard/searches/");
  const supabase = await createClient();
  const { data } = await supabase.from("search_alerts").select("id, name, filters, created_at").eq("user_id", user.id).order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Saved searches</h1>
      {!data?.length ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">Use &quot;Save this search&quot; on any results page to come back to it later.</p>
      ) : (
        <ul className="divide-y rounded-lg border">
          {data.map((s) => {
            const f = s.filters as { path?: string; query?: string };
            const href = `${f.path ?? "/cars-for-sale/"}${f.query ?? ""}`;
            return (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <Link href={href} className="font-medium hover:underline">{s.name || "Saved search"}</Link>
                <form action={deleteSavedSearch.bind(null, s.id)}><Button type="submit" size="sm" variant="ghost">Remove</Button></form>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">Email alerts for new matches are coming soon.</p>
    </div>
  );
}
