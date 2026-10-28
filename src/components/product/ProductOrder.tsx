"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import { BagIcon, WhatsAppIcon } from "@/components/icons";
import type { Product } from "@/content/catalog";
import { rupees, unitPrice } from "@/lib/shop";

const field =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/70 focus:border-teal focus:outline-none";

/** Options, personalisation and quantity → cart. "Order now" adds the gift and opens the order drawer. */
export default function ProductOrder({ product }: { product: Product }) {
  const { add, setOpen } = useCart();
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map((o) => [o.name, o.values[0]?.label ?? ""])),
  );
  const [nameText, setNameText] = useState("");
  const [message, setMessage] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const unit = unitPrice(product, choices);

  function addToCart(openCart: boolean) {
    add({
      slug: product.slug,
      name: product.name,
      image: product.images[0],
      choices,
      name_text: nameText.trim() || undefined,
      message: message.trim() || undefined,
      photos: product.photos,
      qty,
      unit,
    });
    if (openCart) setOpen(true);
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    }
  }

  return (
    <div className="mt-8 space-y-6 border-t border-line pt-8">
      {product.options.map((o) => (
        <fieldset key={o.name}>
          <legend className="text-sm font-semibold">{o.name}</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {o.values.map((v) => {
              const active = choices[o.name] === v.label;
              return (
                <button
                  key={v.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setChoices((c) => ({ ...c, [o.name]: v.label }))}
                  className={`rounded-xl border px-4 py-2.5 text-sm transition-colors ${
                    active ? "border-teal bg-teal/5 font-semibold text-teal-deep ring-1 ring-teal" : "border-line bg-white hover:border-ink/40"
                  }`}
                >
                  {v.label}
                  {typeof v.price === "number" && <span className="ml-1.5 text-xs text-muted">{rupees(v.price)}</span>}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {product.personalise.name && (
        <label className="block">
          <span className="text-sm font-semibold">{product.personalise.name}</span>
          <input value={nameText} onChange={(e) => setNameText(e.target.value)} maxLength={80} className={`${field} mt-2`} />
        </label>
      )}
      {product.personalise.message && (
        <label className="block">
          <span className="text-sm font-semibold">{product.personalise.message}</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={400} rows={3} className={`${field} mt-2 resize-none`} />
        </label>
      )}

      {product.photos > 0 && (
        <p className="flex gap-3 rounded-2xl bg-gold/15 p-4 text-sm leading-relaxed text-ink/80">
          <span aria-hidden="true">📸</span>
          <span>
            You&apos;ll send {product.photos === 1 ? "your photo" : `${product.photos} photos`} on WhatsApp after placing the order.
            Original, full-size photos print best.
          </span>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-full border border-line bg-white">
          <button type="button" aria-label="One less" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-3 text-lg leading-none">
            −
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">
            {qty}
          </span>
          <button type="button" aria-label="One more" onClick={() => setQty((q) => Math.min(99, q + 1))} className="px-4 py-3 text-lg leading-none">
            +
          </button>
        </div>
        <p className="text-sm text-muted">
          {unit === null ? "Price confirmed on WhatsApp" : <>Total <b className="text-lg text-ink">{rupees(unit * qty)}</b></>}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => addToCart(true)}
          className="flex items-center justify-center gap-2 rounded-full bg-wa py-4 font-semibold text-white shadow-lg shadow-wa/25 transition-transform hover:scale-[1.01]"
        >
          <WhatsAppIcon /> Order now
        </button>
        <button
          type="button"
          onClick={() => addToCart(false)}
          className="flex items-center justify-center gap-2 rounded-full border-2 border-ink py-3.5 font-semibold transition-colors hover:bg-ink hover:text-white"
        >
          <BagIcon /> {added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        No payment now. We confirm the design, price and delivery in WhatsApp, then you pay by UPI. Prepaid only — no COD.
      </p>
    </div>
  );
}
