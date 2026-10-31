"use client";

import Image from "next/image";
import { useState } from "react";
import { OCCASIONS, RECIPIENTS, type Category, type OptionValue, type Product, type ProductOption, type Tag } from "@/content/catalog";
import { priceLabel } from "@/lib/shop";
import { Field, PhotoPicker, Toggle, btnGhost, btnPrimary, iconBtn, input, move } from "./ui";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "gift";

const uniqueSlug = (base: string, taken: string[]) => {
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
};

export default function ProductsAdmin({
  products,
  categories,
  onChange,
  readOnly,
}: {
  products: Product[];
  categories: Category[];
  onChange: (products: Product[]) => void;
  readOnly: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const current = products.find((p) => p.slug === editing);
  if (current) {
    return (
      <ProductEditor
        key={current.slug}
        product={current}
        categories={categories}
        otherSlugs={products.filter((p) => p !== current).map((p) => p.slug)}
        readOnly={readOnly}
        onSave={(next) => {
          onChange(products.map((p) => (p === current ? next : p)));
          setEditing(null);
        }}
        onDelete={() => {
          onChange(products.filter((p) => p !== current));
          setEditing(null);
        }}
        onCancel={() => {
          if (!current.name) onChange(products.filter((p) => p !== current)); // a new product that was never filled in
          setEditing(null);
        }}
      />
    );
  }

  function addProduct() {
    const slug = uniqueSlug("new-gift", products.map((p) => p.slug));
    const fresh: Product = {
      slug,
      name: "",
      category: filter || categories[0]?.slug || "",
      price: null,
      description: "",
      highlights: [],
      options: [],
      personalise: {},
      photos: 1,
      images: [],
      hidden: true, // stays off the shop until it's filled in and switched on
    };
    onChange([fresh, ...products]);
    setEditing(slug);
  }

  const shown = products.map((p, i) => ({ p, i })).filter(({ p }) => !filter || p.category === filter);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={addProduct} disabled={readOnly || !categories.length} className={btnPrimary}>
          + Add product
        </button>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className={`${input} w-auto`} aria-label="Filter by category">
          <option value="">All categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name} ({products.filter((p) => p.category === c.slug).length})
            </option>
          ))}
        </select>
      </div>
      <p className="mt-3 text-xs text-muted">The order here is the order on the shop. Tap a product to edit it.</p>

      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {shown.map(({ p, i }) => (
          <li key={p.slug} className={`flex items-center gap-3 p-3 ${p.hidden ? "bg-sand/40" : ""}`}>
            <button onClick={() => setEditing(p.slug)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              <span className="relative h-16 w-13 shrink-0 overflow-hidden rounded-lg bg-sand">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="52px" className={`object-cover ${p.hidden ? "opacity-50" : ""}`} />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{p.name || <i className="text-muted">Untitled product</i>}</span>
                <span className="block truncate text-xs text-muted">
                  {categories.find((c) => c.slug === p.category)?.name ?? "No category"} · {priceLabel(p)}
                </span>
                <span className="mt-1 flex gap-1.5">
                  {p.hidden && <span className="rounded bg-ink/10 px-1.5 py-0.5 text-[10px] font-bold uppercase">Hidden</span>}
                  {p.featured && <span className="rounded bg-gold/40 px-1.5 py-0.5 text-[10px] font-bold uppercase">Bestseller</span>}
                  {!p.images.length && <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-red-800">No photo</span>}
                </span>
              </span>
            </button>
            {!filter && (
              <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                <button aria-label="Move up" disabled={readOnly || i === 0} onClick={() => onChange(move(products, i, i - 1))} className={iconBtn}>
                  ↑
                </button>
                <button aria-label="Move down" disabled={readOnly || i === products.length - 1} onClick={() => onChange(move(products, i, i + 1))} className={iconBtn}>
                  ↓
                </button>
              </div>
            )}
          </li>
        ))}
        {!shown.length && <li className="p-8 text-center text-sm text-muted">No products here yet.</li>}
      </ul>
    </div>
  );
}

// ── one product ──

type OptionDraft = { name: string; text: string };
const optionToText = (values: OptionValue[]) => values.map((v) => (typeof v.price === "number" ? `${v.label} = ${v.price}` : v.label)).join("\n");
function textToValues(text: string): OptionValue[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, price] = line.split("=").map((s) => s.trim());
      const n = price ? Number(price.replace(/[^\d.]/g, "")) : NaN;
      return { label: label.slice(0, 40), price: Number.isFinite(n) && price ? n : null };
    });
}

function ProductEditor({
  product,
  categories,
  otherSlugs,
  readOnly,
  onSave,
  onDelete,
  onCancel,
}: {
  product: Product;
  categories: Category[];
  otherSlugs: string[];
  readOnly: boolean;
  onSave: (p: Product) => void;
  onDelete: () => void;
  onCancel: () => void;
}) {
  const isNew = product.name === "";
  const [p, setP] = useState<Product>(product);
  const [price, setPrice] = useState(product.price === null ? "" : String(product.price));
  const [mrp, setMrp] = useState(product.mrp ? String(product.mrp) : "");
  const [highlights, setHighlights] = useState(product.highlights.join("\n"));
  const [options, setOptions] = useState<OptionDraft[]>(product.options.map((o) => ({ name: o.name, text: optionToText(o.values) })));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [error, setError] = useState("");

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));

  function save() {
    const name = p.name.trim();
    if (!name) return setError("Give the product a name.");
    const slug = slugify(p.slug);
    if (otherSlugs.includes(slug)) return setError(`Another product already uses the link name “${slug}”.`);
    const n = price.trim() === "" ? null : Number(price.replace(/[^\d.]/g, ""));
    if (n !== null && !Number.isFinite(n)) return setError("Price must be a number (or leave it empty for “Price on request”).");
    const m = mrp.trim() === "" ? null : Number(mrp.replace(/[^\d.]/g, ""));
    if (m !== null && !Number.isFinite(m)) return setError("MRP must be a number, or leave it empty.");
    const opts: ProductOption[] = options
      .map((o) => ({ name: o.name.trim(), values: textToValues(o.text) }))
      .filter((o) => o.name || o.values.length);
    if (opts.some((o) => !o.name || !o.values.length)) return setError("Each option needs a name and at least one choice.");
    onSave({
      ...p,
      name,
      slug,
      price: n,
      mrp: m || undefined,
      priceNote: p.priceNote?.trim() || undefined,
      badge: p.badge?.trim() || undefined,
      highlights: highlights.split("\n").map((h) => h.trim()).filter(Boolean).slice(0, 8),
      options: opts,
      personalise: { name: p.personalise.name?.trim() || undefined, message: p.personalise.message?.trim() || undefined },
    });
  }

  return (
    <div className="space-y-6 rounded-2xl border border-line bg-white p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <button onClick={onCancel} className="text-sm font-medium text-muted hover:text-ink">
          ← Back to products
        </button>
        {!isNew && (
          <a href={`/product/${product.slug}`} target="_blank" rel="noopener" className="text-sm font-medium text-teal hover:underline">
            View on shop ↗
          </a>
        )}
      </div>

      <Field label="Photos" hint="First photo is the main one. Upright (portrait) photos look best.">
        <PhotoPicker images={p.images} onChange={(images) => set("images", images)} disabled={readOnly} />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Product name">
          <input
            value={p.name}
            onChange={(e) => setP((x) => ({ ...x, name: e.target.value, slug: slugTouched ? x.slug : slugify(e.target.value) }))}
            maxLength={80}
            className={input}
            placeholder="e.g. Crystal Photo Frame"
          />
        </Field>
        <Field label="Category">
          <select value={p.category} onChange={(e) => set("category", e.target.value)} className={input}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Price (₹)" hint="Empty = “Price on request”">
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" className={input} placeholder="e.g. 299" />
        </Field>
        <Field label="MRP (₹)" hint="optional — shown crossed out with “% off”">
          <input value={mrp} onChange={(e) => setMrp(e.target.value)} inputMode="numeric" className={input} placeholder="e.g. 499" />
        </Field>
        <Field label="After the price" hint="optional">
          <input value={p.priceNote ?? ""} onChange={(e) => set("priceNote", e.target.value)} maxLength={20} className={input} placeholder="onwards / each" />
        </Field>
        <Field label="Badge on the photo" hint="optional">
          <input value={p.badge ?? ""} onChange={(e) => set("badge", e.target.value)} maxLength={24} className={input} placeholder="Bestseller / New / Offer" />
        </Field>
        <Field label="Link name" hint={`/product/${slugify(p.slug)}`}>
          <input
            value={p.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
            }}
            maxLength={60}
            className={input}
          />
        </Field>
      </div>

      <Field label="Description">
        <textarea value={p.description} onChange={(e) => set("description", e.target.value)} rows={4} maxLength={1200} className={`${input} resize-y`} />
      </Field>
      <Field label="Highlights" hint="one per line, shown with ✓">
        <textarea value={highlights} onChange={(e) => setHighlights(e.target.value)} rows={4} className={`${input} resize-y`} placeholder={"HD printing\nGift-ready packing"} />
      </Field>

      <div>
        <p className="text-sm font-semibold">
          Choices for the customer <span className="ml-1 text-xs font-normal text-muted">e.g. sizes or colours — up to 3</span>
        </p>
        <p className="mt-1 text-xs text-muted">
          One choice per line. Add a price with “=”, like <code className="rounded bg-sand px-1">12×18 = 899</code>. A choice&apos;s price replaces the
          product price.
        </p>
        <div className="mt-3 space-y-3">
          {options.map((o, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[200px_1fr_auto]">
              <input
                value={o.name}
                onChange={(e) => setOptions((os) => os.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                placeholder="Size / Colour"
                maxLength={30}
                className={input}
              />
              <textarea
                value={o.text}
                onChange={(e) => setOptions((os) => os.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                rows={Math.max(3, o.text.split("\n").length)}
                placeholder={"8×12 = 499\n12×18 = 899"}
                className={`${input} resize-y font-mono text-xs`}
              />
              <button type="button" onClick={() => setOptions((os) => os.filter((_, j) => j !== i))} className="self-start text-xs text-red-700 hover:underline">
                Remove
              </button>
            </div>
          ))}
          {options.length < 3 && (
            <button type="button" onClick={() => setOptions((os) => [...os, { name: "", text: "" }])} className={btnGhost}>
              + Add a choice (size, colour…)
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Ask for a name / text" hint="label, or empty">
          <input
            value={p.personalise.name ?? ""}
            onChange={(e) => set("personalise", { ...p.personalise, name: e.target.value })}
            maxLength={80}
            className={input}
            placeholder="Name to engrave"
          />
        </Field>
        <Field label="Ask for a note" hint="label, or empty">
          <input
            value={p.personalise.message ?? ""}
            onChange={(e) => set("personalise", { ...p.personalise, message: e.target.value })}
            maxLength={80}
            className={input}
            placeholder="Anything we should know?"
          />
        </Field>
        <Field label="Photos to send" hint="on WhatsApp">
          <input
            type="number"
            min={0}
            max={50}
            value={p.photos}
            onChange={(e) => set("photos", Math.max(0, Math.min(50, Math.round(Number(e.target.value) || 0))))}
            className={input}
          />
        </Field>
      </div>

      <TagPicker label="Occasions" hint="for “Shop by occasion”" tags={OCCASIONS} value={p.occasions ?? []} onChange={(v) => set("occasions", v)} />
      <TagPicker label="Gift for" hint="for “Who is the gift for?”" tags={RECIPIENTS} value={p.recipients ?? []} onChange={(v) => set("recipients", v)} />

      <div className="grid gap-4 rounded-xl bg-sand/50 p-4 sm:grid-cols-2">
        <Toggle checked={!p.hidden} onChange={(v) => set("hidden", !v || undefined)} label="Show on the shop" hint="Off = hidden from customers" />
        <Toggle checked={!!p.featured} onChange={(v) => set("featured", v || undefined)} label="Bestseller" hint="Shown on the home page" />
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <button
          type="button"
          disabled={readOnly}
          onClick={() => confirm(`Delete “${p.name || "this product"}”? It disappears from the shop when you save.`) && onDelete()}
          className="text-sm font-semibold text-red-700 hover:underline disabled:opacity-50"
        >
          Delete product
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className={btnGhost}>
            Cancel
          </button>
          <button type="button" disabled={readOnly} onClick={save} className={btnPrimary}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function TagPicker({ label, hint, tags, value, onChange }: { label: string; hint: string; tags: Tag[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div>
      <p className="text-sm font-semibold">
        {label} <span className="ml-1 text-xs font-normal text-muted">{hint}</span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {tags.map((t) => {
          const on = value.includes(t.slug);
          return (
            <button
              key={t.slug}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== t.slug) : [...value, t.slug])}
              className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-teal bg-teal text-white" : "border-line bg-white hover:border-ink/40"}`}
            >
              {t.emoji} {t.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
