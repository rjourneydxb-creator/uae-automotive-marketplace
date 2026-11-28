import Image from "next/image";
import Link from "@/components/i18n/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { dealerLogoUrl, type PublicDealer } from "@/lib/data/dealers";

export function DealerCard({ dealer, count }: { dealer: PublicDealer; count?: number }) {
  const logo = dealerLogoUrl(dealer.logo_path);
  const where = dealer.location ? (dealer.location.parent ? `${dealer.location.name}, ${dealer.location.parent.name}` : dealer.location.name) : null;
  return (
    <Link href={`/dealers/${dealer.slug}/`} className="flex gap-4 rounded-lg border p-4 hover:border-primary">
      <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-xl font-bold text-primary">
        {logo ? <Image src={logo} alt="" fill sizes="64px" className="object-contain" /> : dealer.business_name.slice(0, 1)}
      </span>
      <span className="min-w-0 space-y-1">
        <span className="flex items-center gap-1 font-semibold">{dealer.business_name}<BadgeCheck className="size-4 shrink-0 text-primary" aria-label="Verified dealer" /></span>
        {where && <span className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" aria-hidden />{where}</span>}
        {count !== undefined && <span className="block text-sm text-muted-foreground">{count} {count === 1 ? "car" : "cars"} for sale</span>}
      </span>
    </Link>
  );
}
