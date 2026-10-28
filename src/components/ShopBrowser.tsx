"use client";

import { useEffect, useMemo, useState } from "react";
import type { Category, Product } from "@/content/catalog";
import { fromPrice } from "@/lib/shop";
import ProductCard from "./ProductCard";

type Sort = "featured" | "low" | "high";

/** Category chips + search over the whole catalog. The chosen category lives in the URL hash (#frames). */
export default function ShopBrowser({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("featured");

  useEffect(() => {
    const sync = () => {
      const hash = decodeURIComponent(location.hash.slice(1));
      setCategory(categories.some((c) => c.slug === hash) ? hash : "");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [categories]);

  const choose = (slug: string) => {
    setCategory(slug);
    history.replaceState(null, "", slug ? `#${slug}` : location.pathname);
  };

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter(
      (p) =>
        (!category || p.category === category) &&
        (!q || [p.name, p.description, ...p.highlights].join(" ").toLowerCase().includes(q)),
    );
    if (sort === "featured") return list;
    // "Price on request" items go last either way.
    const price = (p: Product) => fromPrice(p) ?? (sort === "low" ? Infinity : -Infinity);
    return [...list].sort((a, b) => (sort === "low" ? price(a) - price(b) : price(b) - price(a)));
  }, [products, category, query, sort]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/80 hover:border-ink/40"
    }`;

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 mt-8 border-b border-line bg-background/95 px-4 py-3 backdrop-blur sm:top-[72px] sm:-mx-6 sm:px-6">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button onClick={() => choose("")} className={chip(!category)}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.slug} onClick={() => choose(c.slug)} className={chip(category === c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gifts — frame, lamp, rakhi, name…"
            aria-label="Search gifts"
            className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm focus:border-teal focus:outline-none"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort"
            className="rounded-full border border-line bg-white px-3 py-2.5 text-sm focus:border-teal focus:outline-none"
          >
            <option value="featured">Popular</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      {category && <p className="mt-6 text-sm text-muted">{categories.find((c) => c.slug === category)?.blurb}</p>}

      {shown.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-center text-muted">
          No gifts match “{query}”. Try another word, or ask us on WhatsApp — we customise almost anything.
        </p>
      )}
    </>
  );
}
