"use client";

import { useEffect, useState } from "react";
import { FacebookIcon, WhatsAppIcon } from "@/components/icons";
import { useCart } from "@/components/cart/CartProvider";

/** Share a gift with family ("what do you think of this for Amma?") — WhatsApp first. */
export default function ShareButtons({ name, slug }: { name: string; slug: string }) {
  const { siteUrl } = useCart();
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only capability, known after hydration
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  const url = `${siteUrl}/product/${slug}`;
  const text = `Look at this gift from JOGI Creative Gifts: ${name} ${url}`;
  const round = "grid h-10 w-10 place-items-center rounded-full border border-line bg-white hover:bg-sand";

  async function nativeShare() {
    try {
      await navigator.share({ title: name, text: `Look at this gift: ${name}`, url });
    } catch {}
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-5 text-sm">
      <span className="mr-1 text-muted">Share this gift:</span>
      <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" aria-label="Share on WhatsApp" className={`${round} text-wa`}>
        <WhatsAppIcon />
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener"
        aria-label="Share on Facebook"
        className={`${round} text-[#1877f2]`}
      >
        <FacebookIcon />
      </a>
      <button type="button" onClick={copy} className="rounded-full border border-line bg-white px-4 py-2 font-medium hover:bg-sand">
        {copied ? "Link copied ✓" : "Copy link"}
      </button>
      {canShare && (
        <button type="button" onClick={nativeShare} className="rounded-full border border-line bg-white px-4 py-2 font-medium hover:bg-sand">
          More…
        </button>
      )}
    </div>
  );
}
