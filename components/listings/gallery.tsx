"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { CarPlaceholder } from "./car-placeholder";

export function Gallery({ images, title }: { images: { src: string; alt: string }[]; title: string }) {
  const [active, setActive] = useState(0);
  if (images.length === 0) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
        <CarPlaceholder label={`${title}: no photos yet`} />
      </div>
    );
  }
  const current = images[active] ?? images[0];
  return (
    <div className="space-y-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
        <Image src={current.src} alt={current.alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === active}
                className={cn("relative block aspect-[4/3] w-full overflow-hidden rounded-md border-2", i === active ? "border-primary" : "border-transparent")}
              >
                <Image src={img.src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
