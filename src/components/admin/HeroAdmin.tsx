"use client";

import Image from "next/image";
import type { Product } from "@/content/catalog";
import { defaultHero, type HeroCard, type HeroContent } from "@/content/site";
import { Field, PhotoPicker, btnGhost, input } from "./ui";

/** The top of the home page: headline, text, the three photo cards, the sticker and the three numbers. */
export default function HeroAdmin({
  hero,
  products,
  onChange,
  readOnly,
}: {
  hero: HeroContent;
  products: Product[];
  onChange: (h: HeroContent) => void;
  readOnly: boolean;
}) {
  const set = <K extends keyof HeroContent>(k: K, v: HeroContent[K]) => onChange({ ...hero, [k]: v });
  const cards: HeroCard[] = [0, 1, 2].map((i) => hero.cards[i] ?? { product: "", image: "", caption: "" });
  const stats = [0, 1, 2].map((i) => hero.stats[i] ?? { value: "", label: "" });
  const setCard = (i: number, patch: Partial<HeroCard>) => set("cards", cards.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const setStat = (i: number, patch: Partial<{ value: string; label: string }>) =>
    set("stats", stats.map((st, j) => (j === i ? { ...st, ...patch } : st)));
  const preview = (c: HeroCard) => {
    const p = products.find((x) => x.slug === c.product);
    return { image: c.image || p?.images[0] || "", caption: c.caption || p?.name || "" };
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        This is the first thing customers see on the home page. Change it for festivals and offers — e.g. “Rakhi gifts from ₹49”.
      </p>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Text</h3>
        <Field label="Small label at the top" hint="empty = hidden">
          <input value={hero.eyebrow} maxLength={60} onChange={(e) => set("eyebrow", e.target.value)} className={input} disabled={readOnly} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Headline">
            <input value={hero.title} maxLength={50} onChange={(e) => set("title", e.target.value)} className={input} disabled={readOnly} />
          </Field>
          <Field label="Headline — teal part" hint="optional">
            <input value={hero.titleAccent} maxLength={40} onChange={(e) => set("titleAccent", e.target.value)} className={input} disabled={readOnly} />
          </Field>
        </div>
        <Field label="Description" hint="empty = hidden">
          <textarea value={hero.text} maxLength={260} rows={3} onChange={(e) => set("text", e.target.value)} className={`${input} resize-y`} disabled={readOnly} />
        </Field>
        <Field label="Telugu line" hint="empty = hidden">
          <input lang="te" value={hero.telugu} maxLength={120} onChange={(e) => set("telugu", e.target.value)} className={input} disabled={readOnly} />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Photo cards</h3>
        <p className="text-xs text-muted">Pick a product for each card. Its main photo and name are used, or upload a special photo and caption just for here.</p>
        <div className="grid gap-4 lg:grid-cols-3">
          {cards.map((c, i) => {
            const pv = preview(c);
            return (
              <div key={i} className="space-y-3 rounded-xl border border-line p-3">
                <p className="text-xs font-bold uppercase tracking-wider text-teal">{["Left card", "Right card", "Front card"][i]}</p>
                <div className="flex gap-3">
                  <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {pv.image && <Image src={pv.image} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <p className="self-end font-display text-sm italic text-muted">{pv.caption || "—"}</p>
                </div>
                <Field label="Product">
                  <select value={c.product} onChange={(e) => setCard(i, { product: e.target.value })} className={input} disabled={readOnly}>
                    <option value="">— Choose automatically —</option>
                    {products.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name || p.slug}
                        {p.hidden ? " (hidden)" : ""}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Special photo" hint="optional">
                  <PhotoPicker images={c.image ? [c.image] : []} onChange={(imgs) => setCard(i, { image: imgs[0] ?? "" })} max={1} disabled={readOnly} />
                </Field>
                <Field label="Caption" hint="optional">
                  <input value={c.caption} maxLength={40} onChange={(e) => setCard(i, { caption: e.target.value })} placeholder="Product name" className={input} disabled={readOnly} />
                </Field>
              </div>
            );
          })}
        </div>
        <Field label="Yellow sticker on the photos" hint="e.g. From ₹49 — empty = hidden">
          <input value={hero.badge} maxLength={20} onChange={(e) => set("badge", e.target.value)} className={input} disabled={readOnly} />
        </Field>
      </section>

      <section className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <h3 className="font-display text-lg font-semibold">Three numbers under the buttons</h3>
        <p className="text-xs text-muted">Leave a row empty to hide it.</p>
        {stats.map((st, i) => (
          <div key={i} className="grid grid-cols-[120px_1fr] gap-3">
            <input value={st.value} maxLength={14} onChange={(e) => setStat(i, { value: e.target.value })} placeholder="₹49" className={input} disabled={readOnly} aria-label={`Number ${i + 1}`} />
            <input value={st.label} maxLength={30} onChange={(e) => setStat(i, { label: e.target.value })} placeholder="gifts start from" className={input} disabled={readOnly} aria-label={`Label ${i + 1}`} />
          </div>
        ))}
      </section>

      <button
        type="button"
        disabled={readOnly}
        onClick={() => confirm("Put back the original home page text, photos and numbers?") && onChange(defaultHero)}
        className={btnGhost}
      >
        Reset to original
      </button>
    </div>
  );
}
