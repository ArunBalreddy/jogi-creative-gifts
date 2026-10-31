"use client";

import Image from "next/image";
import type { Category, Product } from "@/content/catalog";
import { Field, PhotoPicker, btnPrimary, iconBtn, input, move } from "./ui";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export default function CategoriesAdmin({
  categories,
  products,
  onChange,
  readOnly,
}: {
  categories: Category[];
  products: Product[];
  onChange: (c: Category[]) => void;
  readOnly: boolean;
}) {
  const update = (i: number, patch: Partial<Category>) => onChange(categories.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  function add() {
    let slug = "new-category";
    for (let n = 2; categories.some((c) => c.slug === slug); n++) slug = `new-category-${n}`;
    onChange([...categories, { slug, name: "New category", blurb: "", image: "" }]);
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Categories group your products on the home page and in the shop. A category with no visible products is hidden automatically.
      </p>
      {categories.map((c, i) => {
        const count = products.filter((p) => p.category === c.slug).length;
        const productPhotos = [...new Set(products.filter((p) => p.category === c.slug).flatMap((p) => p.images.slice(0, 1)))];
        return (
          <div key={c.slug} className="grid gap-4 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[auto_1fr_auto]">
            <div className="w-24">
              <PhotoPicker images={c.image ? [c.image] : []} onChange={(imgs) => update(i, { image: imgs[0] ?? "" })} max={1} disabled={readOnly} />
            </div>
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Name">
                  <input
                    value={c.name}
                    maxLength={40}
                    onChange={(e) => {
                      // A brand-new category takes its link name from the name (existing links stay stable).
                      const fresh = c.slug.startsWith("new-category") && count === 0;
                      const slug = fresh ? slugify(e.target.value) || c.slug : c.slug;
                      update(i, { name: e.target.value, ...(fresh && !categories.some((x, j) => j !== i && x.slug === slug) ? { slug } : {}) });
                    }}
                    className={input}
                  />
                </Field>
                <Field label="Short description">
                  <input value={c.blurb} maxLength={80} onChange={(e) => update(i, { blurb: e.target.value })} className={input} />
                </Field>
              </div>
              {productPhotos.length > 0 && (
                <div>
                  <p className="text-xs text-muted">Or use a product photo:</p>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {productPhotos.slice(0, 8).map((src) => (
                      <button
                        key={src}
                        type="button"
                        disabled={readOnly}
                        onClick={() => update(i, { image: src })}
                        className={`relative h-14 w-11 overflow-hidden rounded-lg border-2 ${c.image === src ? "border-teal" : "border-transparent"}`}
                        aria-label="Use this photo"
                      >
                        <Image src={src} alt="" fill sizes="44px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-xs text-muted">
                {count} product{count === 1 ? "" : "s"} · link: /shop?c={c.slug}
              </p>
            </div>
            <div className="flex gap-1 sm:flex-col">
              <button aria-label="Move up" disabled={readOnly || i === 0} onClick={() => onChange(move(categories, i, i - 1))} className={iconBtn}>
                ↑
              </button>
              <button aria-label="Move down" disabled={readOnly || i === categories.length - 1} onClick={() => onChange(move(categories, i, i + 1))} className={iconBtn}>
                ↓
              </button>
              <button
                aria-label="Delete category"
                title={count ? "Move or delete its products first" : "Delete"}
                disabled={readOnly || count > 0 || categories.length === 1}
                onClick={() => confirm(`Delete the category “${c.name}”?`) && onChange(categories.filter((_, j) => j !== i))}
                className={`${iconBtn} text-red-700`}
              >
                ✕
              </button>
            </div>
          </div>
        );
      })}
      <button onClick={add} disabled={readOnly || categories.length >= 30} className={btnPrimary}>
        + Add category
      </button>
    </div>
  );
}
