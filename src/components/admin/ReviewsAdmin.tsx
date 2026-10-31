"use client";

import type { Product, Review } from "@/content/catalog";
import { Field, btnPrimary, iconBtn, input, move } from "./ui";

/** Reviews are typed in by the shop (from WhatsApp messages, Google reviews…) — the site never shows made-up ratings. */
export default function ReviewsAdmin({
  reviews,
  products,
  onChange,
  readOnly,
}: {
  reviews: Review[];
  products: Product[];
  onChange: (r: Review[]) => void;
  readOnly: boolean;
}) {
  const update = (i: number, patch: Partial<Review>) => onChange(reviews.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const add = () =>
    onChange([{ id: `r-${Date.now().toString(36)}`, name: "", place: "", rating: 5, text: "", product: "" }, ...reviews]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Add real reviews from happy customers (e.g. copy a WhatsApp message, with their permission). They appear on the home page
        and on the product they&apos;re about. The section stays hidden until you add one.
      </p>
      <button onClick={add} disabled={readOnly || reviews.length >= 100} className={btnPrimary}>
        + Add review
      </button>
      {reviews.map((r, i) => (
        <div key={r.id} className="grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[1fr_auto]">
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Customer name">
                <input value={r.name} maxLength={40} onChange={(e) => update(i, { name: e.target.value })} className={input} placeholder="Swathi" />
              </Field>
              <Field label="Place" hint="optional">
                <input value={r.place} maxLength={40} onChange={(e) => update(i, { place: e.target.value })} className={input} placeholder="Hyderabad" />
              </Field>
              <Field label="Stars">
                <div className="flex gap-1 pt-1" role="radiogroup" aria-label="Stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={r.rating === n}
                      aria-label={`${n} stars`}
                      onClick={() => update(i, { rating: n })}
                      className={`text-2xl ${n <= r.rating ? "text-gold" : "text-ink/20"}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </Field>
            </div>
            <Field label="Review">
              <textarea value={r.text} maxLength={600} rows={3} onChange={(e) => update(i, { text: e.target.value })} className={`${input} resize-y`} />
            </Field>
            <Field label="About which product" hint="optional">
              <select value={r.product} onChange={(e) => update(i, { product: e.target.value })} className={input}>
                <option value="">— General —</option>
                {products.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name || p.slug}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex gap-1 sm:flex-col">
            <button aria-label="Move up" disabled={readOnly || i === 0} onClick={() => onChange(move(reviews, i, i - 1))} className={iconBtn}>
              ↑
            </button>
            <button aria-label="Move down" disabled={readOnly || i === reviews.length - 1} onClick={() => onChange(move(reviews, i, i + 1))} className={iconBtn}>
              ↓
            </button>
            <button
              aria-label="Delete review"
              disabled={readOnly}
              onClick={() => confirm("Delete this review?") && onChange(reviews.filter((_, j) => j !== i))}
              className={`${iconBtn} text-red-700`}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
