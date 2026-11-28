import Image from "next/image";
import Link from "@/components/i18n/link";
import { Gauge, MapPin, Phone } from "lucide-react";
import { formatAed } from "@/lib/utils";
import { coverImage, listingPath, locationLabel, publicImageUrl, whatsappLink, type ListingSummary } from "@/lib/listings";
import { CarPlaceholder } from "./car-placeholder";
import { T } from "@/components/i18n/t";
import { EnumText } from "@/components/i18n/enum-text";

export function ListingCard({ listing, priority = false }: { listing: ListingSummary; priority?: boolean }) {
  const href = listingPath(listing);
  const cover = coverImage(listing);
  const where = locationLabel(listing);
  const name = `${listing.year} ${listing.make?.name ?? ""} ${listing.model?.name ?? ""}`.trim();

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-muted" aria-label={listing.title}>
        {cover ? (
          <Image
            src={publicImageUrl(cover.storage_path)}
            alt={cover.alt_text ?? listing.title}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform group-hover:scale-105"
            priority={priority}
          />
        ) : (
          <CarPlaceholder label={`${listing.title}: no photo yet`} />
        )}
        <div className="absolute start-2 top-2 flex gap-1">
          {listing.is_featured && <span className="rounded bg-accent px-2 py-0.5 text-xs font-semibold text-white"><T k="card.featured" /></span>}
          {listing.is_demo && <span className="rounded bg-foreground/70 px-2 py-0.5 text-xs text-white"><T k="card.demo" /></span>}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xl font-bold text-primary">{formatAed(listing.price_aed)}</p>
        <h3 className="font-semibold leading-snug">
          <Link href={href} className="hover:underline">
            {name}
            {listing.trim ? <span className="font-normal text-muted-foreground"> {listing.trim}</span> : null}
          </Link>
        </h3>
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-1"><Gauge className="h-3.5 w-3.5" aria-hidden />{listing.mileage_km.toLocaleString("en-AE")} km</li>
          {where && <li className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden />{where}</li>}
        </ul>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {listing.regional_spec && (
            <span className="rounded border px-1.5 py-0.5"><EnumText group="spec" value={listing.regional_spec} /> <T k="card.spec" /></span>
          )}
          <span className="rounded border px-1.5 py-0.5">{listing.dealer_id ? <T k="card.dealer" /> : <T k="card.private" />}</span>
          {listing.condition === "new" && <span className="rounded border px-1.5 py-0.5"><T k="card.new" /></span>}
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          {listing.contact_phone && (
            <a href={`tel:${listing.contact_phone}`} className="flex flex-1 items-center justify-center gap-1 rounded-md border px-2 py-1.5 text-sm hover:bg-muted" data-event="seller_phone_clicked">
              <Phone className="h-3.5 w-3.5" aria-hidden /> <T k="card.call" />
            </a>
          )}
          {listing.contact_whatsapp && (
            <a
              href={whatsappLink(listing.contact_whatsapp, `Hi, I'm interested in your ${name} listed for ${formatAed(listing.price_aed)}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center rounded-md border px-2 py-1.5 text-sm hover:bg-muted"
              data-event="seller_whatsapp_clicked"
            >
              <T k="card.whatsapp" />
            </a>
          )}
          <Link href={href} className="flex flex-1 items-center justify-center rounded-md bg-primary px-2 py-1.5 text-sm text-primary-foreground hover:bg-primary/90">
            <T k="card.view" />
          </Link>
        </div>
      </div>
    </article>
  );
}
