"use client";

import Image from "next/image";
import { useState } from "react";
import { GiftIcon } from "@/components/icons";

export default function ProductGallery({ images, name, badge }: { images: string[]; name: string; badge?: string }) {
  const [active, setActive] = useState(0);
  const src = images[active];
  return (
    <div className="md:sticky md:top-28 md:self-start">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-sand">
        {src ? (
          <Image key={src} src={src} alt={name} fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        ) : (
          <div className="confetti grid h-full place-items-center text-plum/40">
            <div className="flex flex-col items-center gap-3">
              <GiftIcon className="h-20 w-20" />
              <span className="text-sm">Photo coming soon</span>
            </div>
          </div>
        )}
        {badge && (
          <span className="absolute left-4 top-4 rounded-full bg-gold px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-ink">{badge}</span>
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((img, i) => (
            <button
              key={img}
              onClick={() => setActive(i)}
              aria-label={`Photo ${i + 1}`}
              aria-pressed={i === active}
              className={`relative aspect-[4/5] w-20 overflow-hidden rounded-xl border-2 ${i === active ? "border-teal" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={img} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
