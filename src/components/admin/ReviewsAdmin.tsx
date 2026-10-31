"use client";

import { useState, useTransition } from "react";
import { approveReviewAction, deletePendingAction, listPendingAction } from "@/app/admin/actions";
import type { Product, Review } from "@/content/catalog";
import type { PendingReview } from "@/lib/reviews";
import { Field, btnGhost, btnPrimary, iconBtn, input, move } from "./ui";

/** Reviews are typed in by the shop (from WhatsApp messages, Google reviews…) — the site never shows made-up ratings. */
export default function ReviewsAdmin({
  reviews,
  products,
  onChange,
  readOnly,
  pending,
  onPending,
  onApproved,
}: {
  reviews: Review[];
  products: Product[];
  onChange: (r: Review[]) => void;
  readOnly: boolean;
  pending: PendingReview[];
  onPending: (p: PendingReview[]) => void;
  onApproved: (r: Review) => void;
}) {
  const [busy, startBusy] = useTransition();
  const [message, setMessage] = useState("");

  const refresh = () =>
    startBusy(async () => {
      const res = await listPendingAction();
      if (res.ok) {
        onPending(res.pending);
        setMessage(res.pending.length ? "" : "No new reviews right now.");
      } else setMessage(res.error);
    });
  const approve = (r: PendingReview) =>
    startBusy(async () => {
      const res = await approveReviewAction(r.id);
      if (res.ok) {
        onApproved(res.review);
        onPending(pending.filter((x) => x.id !== r.id));
        setMessage(`Published ${r.name}'s review on the shop.`);
      } else setMessage(res.error);
    });
  const reject = (r: PendingReview) => {
    if (!confirm(`Delete ${r.name}'s review? It won't be shown on the shop.`)) return;
    startBusy(async () => {
      const res = await deletePendingAction(r.id);
      if (res.ok) onPending(pending.filter((x) => x.id !== r.id));
      else setMessage(res.error ?? "Couldn't delete.");
    });
  };
  const productName = (slug: string) => products.find((p) => p.slug === slug)?.name;
  const update = (i: number, patch: Partial<Review>) => onChange(reviews.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const add = () =>
    onChange([{ id: `r-${Date.now().toString(36)}`, name: "", place: "", rating: 5, text: "", product: "" }, ...reviews]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border-2 border-gold/60 bg-gold/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-lg font-semibold">
            Waiting for your approval {pending.length > 0 && <span className="ml-1 rounded-full bg-ink px-2 py-0.5 text-xs text-white">{pending.length}</span>}
          </h3>
          <button onClick={refresh} disabled={busy} className={btnGhost}>
            {busy ? "Checking…" : "Check for new"}
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">
          Customers send these from the “Write a review” page (/review). Nothing shows on the shop until you tap Publish.
        </p>
        {message && <p className="mt-3 text-sm text-teal-deep">{message}</p>}
        <div className="mt-4 space-y-3">
          {pending.map((r) => (
            <div key={r.id} className="rounded-xl border border-line bg-white p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p>
                  <b>{r.name}</b>
                  {r.place && <span className="text-muted"> · {r.place}</span>}
                  <span className="ml-2 tracking-widest text-gold">{"★".repeat(r.rating)}</span>
                  <span className="tracking-widest text-ink/15">{"★".repeat(5 - r.rating)}</span>
                </p>
                <span className="text-xs text-muted">{new Date(r.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
              {r.product && <p className="mt-1 text-xs text-muted">About: {productName(r.product) ?? r.product}</p>}
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed">{r.text}</p>
              {r.phone && <p className="mt-2 text-xs text-muted">Phone (private): {r.phone}</p>}
              <div className="mt-3 flex gap-2">
                <button onClick={() => approve(r)} disabled={busy || readOnly} className={btnPrimary}>
                  Publish
                </button>
                <button onClick={() => reject(r)} disabled={busy || readOnly} className={`${btnGhost} text-red-700`}>
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!pending.length && <p className="text-sm text-muted">No reviews waiting.</p>}
        </div>
      </section>

      <h3 className="pt-4 font-display text-lg font-semibold">Published reviews</h3>
      <p className="text-sm text-muted">
        You can also add real reviews from happy customers (e.g. copy a WhatsApp message, with their permission). They appear on the home page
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
