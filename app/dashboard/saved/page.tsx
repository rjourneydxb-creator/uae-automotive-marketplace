import { requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { LISTING_SUMMARY_SELECT, type ListingSummary } from "@/lib/listings";
import { ListingCard } from "@/components/listings/listing-card";

export const metadata = { title: "Saved cars" };

export default async function SavedPage() {
  const user = await requireUser("/dashboard/saved/");
  const supabase = await createClient();
  const { data } = await supabase
    .from("saved_listings")
    .select(`created_at, listing:listings(${LISTING_SUMMARY_SELECT}, status)`)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const listings = (data ?? []).map((r) => r.listing as unknown as (ListingSummary & { status: string }) | null).filter((l): l is ListingSummary & { status: string } => Boolean(l));
  const live = listings.filter((l) => l.status === "published");
  const gone = listings.length - live.length;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Saved cars</h1>
      {live.length === 0 ? (
        <p className="rounded-lg border border-dashed p-10 text-center text-muted-foreground">Tap the heart on any car to save it here.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{live.map((l) => <li key={l.id}><ListingCard listing={l} /></li>)}</ul>
      )}
      {gone > 0 && <p className="text-sm text-muted-foreground">{gone} saved {gone === 1 ? "car is" : "cars are"} no longer available.</p>}
    </div>
  );
}
