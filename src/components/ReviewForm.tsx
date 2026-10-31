"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState, useState } from "react";
import { submitReviewAction, type ReviewFormState } from "@/app/(shop)/review/actions";

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-ink placeholder:text-muted/60 focus:border-teal focus:outline-none";
const WORDS = ["", "Poor", "Okay", "Good", "Very good", "Loved it!"];

export default function ReviewForm({ products }: { products: { slug: string; name: string }[] }) {
  const params = useSearchParams();
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReviewAction, {});
  // Controlled fields sent via onSubmit (not the form's `action`): React resets forms after an action, even
  // controlled selects, which would wipe what the customer typed if the submission fails.
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [values, setValues] = useState(() => {
    const p = params.get("product") ?? "";
    return { name: "", place: "", phone: "", text: "", product: products.some((x) => x.slug === p) ? p : "" };
  });
  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  if (state.ok) {
    return (
      <div className="mt-8 rounded-3xl border border-line bg-white p-8 text-center">
        <p className="text-5xl">🎉</p>
        <h2 className="mt-4 font-display text-2xl font-semibold">Thank you for your review!</h2>
        <p className="mt-2 text-muted">
          {state.live ? "Your review is now on our website. 💛" : "It will appear on the website once we've had a look at it."}
        </p>
        <Link href="/shop" className="mt-6 inline-block rounded-full bg-ink px-7 py-3.5 font-semibold text-white hover:bg-teal-deep">
          Back to the shop
        </Link>
      </div>
    );
  }

  const shown = hover || rating;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-8 space-y-5 rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <fieldset>
        <legend className="text-sm font-semibold">Your rating *</legend>
        <div className="mt-2 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              aria-pressed={rating === n}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className={`text-4xl leading-none transition-transform hover:scale-110 ${n <= shown ? "text-gold" : "text-ink/15"}`}
            >
              ★
            </button>
          ))}
          <span className="ml-3 text-sm font-medium text-muted">{WORDS[shown]}</span>
        </div>
        <input type="hidden" name="rating" value={rating || ""} />
      </fieldset>

      <label className="block text-sm font-semibold">
        Which gift did you get?
        <select name="product" value={values.product} onChange={set("product")} className={field}>
          <option value="">— Choose (optional) —</option>
          {products.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-semibold">
        Your review *
        <textarea
          name="text"
          value={values.text}
          onChange={set("text")}
          required
          minLength={10}
          maxLength={600}
          rows={4}
          placeholder="The frame came out beautifully and my parents loved it…"
          className={`${field} resize-none`}
        />
        <span className="mt-1 block text-right text-xs font-normal text-muted">{values.text.length}/600</span>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Your name *
          <input name="name" value={values.name} onChange={set("name")} required maxLength={40} autoComplete="name" className={field} />
        </label>
        <label className="block text-sm font-semibold">
          Your town / city
          <input name="place" value={values.place} onChange={set("place")} maxLength={40} placeholder="Tandur" className={field} />
        </label>
      </div>
      <label className="block text-sm font-semibold">
        Phone <span className="font-normal text-muted">(optional — never shown, only so we can thank you)</span>
        <input name="phone" value={values.phone} onChange={set("phone")} inputMode="tel" maxLength={15} autoComplete="tel" className={field} />
      </label>

      {/* Hidden from people; bots tend to fill it in. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || !rating}
        className="w-full rounded-full bg-ink py-4 font-semibold text-white transition-colors hover:bg-teal-deep disabled:opacity-50"
      >
        {pending ? "Sending…" : rating ? "Send review" : "Choose a star rating first"}
      </button>
      <p className="text-center text-xs text-muted">Only your name, town and review are shown on the website.</p>
    </form>
  );
}
