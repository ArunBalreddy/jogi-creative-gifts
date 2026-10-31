"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BUDGETS, type Category, type Product, type Tag } from "@/content/catalog";
import { fromPrice, rupees } from "@/lib/shop";
import ProductCard from "./ProductCard";

type Sort = "featured" | "low" | "high";

/**
 * Filters live in the URL (?c=frames&occasion=birthday&for=mother&under=499&q=lamp), so home-page links,
 * shared links and the back button all work. Old #frames links still pick the category.
 */
export default function ShopBrowser({
  products,
  categories,
  occasions,
  recipients,
}: {
  products: Product[];
  categories: Category[];
  occasions: Tag[];
  recipients: Tag[];
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const category = params.get("c") ?? "";
  const occasion = params.get("occasion") ?? "";
  const recipient = params.get("for") ?? "";
  const under = Number(params.get("under")) || 0;
  const sort = (params.get("sort") as Sort) || "featured";
  const [query, setQuery] = useState(params.get("q") ?? "");

  const update = (patch: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === "" || v === 0 || v === "featured") next.delete(k);
      else next.set(k, String(v));
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Legacy #category links → ?c=category.
  useEffect(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash && categories.some((c) => c.slug === hash)) router.replace(`${pathname}?c=${hash}`, { scroll: false });
  }, [categories, pathname, router]);

  // Keep the search box in sync when the header search changes the URL.
  const urlQuery = params.get("q") ?? "";
  // eslint-disable-next-line react-hooks/set-state-in-effect -- mirror the URL into the controlled input
  useEffect(() => setQuery(urlQuery), [urlQuery]);

  const shown = useMemo(() => {
    const q = urlQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const price = fromPrice(p);
      return (
        (!category || p.category === category) &&
        (!occasion || p.occasions?.includes(occasion)) &&
        (!recipient || p.recipients?.includes(recipient)) &&
        (!under || (price !== null && price <= under)) &&
        (!q || [p.name, p.description, ...p.highlights].join(" ").toLowerCase().includes(q))
      );
    });
    if (sort === "featured") return list;
    // "Price on request" items go last either way.
    const price = (p: Product) => fromPrice(p) ?? (sort === "low" ? Infinity : -Infinity);
    return [...list].sort((a, b) => (sort === "low" ? price(a) - price(b) : price(b) - price(a)));
  }, [products, category, occasion, recipient, under, urlQuery, sort]);

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink/80 hover:border-ink/40"
    }`;
  const select = "min-w-0 rounded-full border border-line bg-white px-3 py-2.5 text-sm focus:border-teal focus:outline-none";
  const active = [
    occasion && occasions.find((o) => o.slug === occasion),
    recipient && recipients.find((r) => r.slug === recipient),
  ].filter(Boolean) as Tag[];
  const filtered = !!(category || occasion || recipient || under || urlQuery);

  return (
    <>
      <div className="sticky top-16 z-20 -mx-4 mt-8 border-b border-line bg-background/95 px-4 py-3 backdrop-blur sm:top-[72px] sm:-mx-6 sm:px-6">
        <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          <button onClick={() => update({ c: "" })} className={chip(!category)}>
            All
          </button>
          {categories.map((c) => (
            <button key={c.slug} onClick={() => update({ c: c.slug })} className={chip(category === c.slug)}>
              {c.name}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:flex">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && update({ q: query.trim() })}
            onBlur={() => query.trim() !== urlQuery && update({ q: query.trim() })}
            placeholder="Search — frame, lamp, rakhi…"
            aria-label="Search gifts"
            className="col-span-2 min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm focus:border-teal focus:outline-none"
          />
          <select value={occasion} onChange={(e) => update({ occasion: e.target.value })} aria-label="Occasion" className={select}>
            <option value="">Any occasion</option>
            {occasions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.emoji} {o.name}
              </option>
            ))}
          </select>
          <select value={recipient} onChange={(e) => update({ for: e.target.value })} aria-label="Gift for" className={select}>
            <option value="">For anyone</option>
            {recipients.map((r) => (
              <option key={r.slug} value={r.slug}>
                {r.emoji} {r.name}
              </option>
            ))}
          </select>
          <select value={under || ""} onChange={(e) => update({ under: Number(e.target.value) || 0 })} aria-label="Budget" className={select}>
            <option value="">Any budget</option>
            {BUDGETS.map((b) => (
              <option key={b} value={b}>
                Under {rupees(b)}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort" className={select}>
            <option value="featured">Popular</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>
          {shown.length} {shown.length === 1 ? "gift" : "gifts"}
          {active.length > 0 && ` · ${active.map((t) => `${t.emoji} ${t.name}`).join(" · ")}`}
          {under > 0 && ` · under ${rupees(under)}`}
        </span>
        {filtered && (
          <button
            onClick={() => {
              setQuery("");
              router.replace(pathname, { scroll: false });
            }}
            className="font-semibold text-teal hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {shown.length ? (
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((p, i) => (
            <ProductCard key={p.slug} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <p className="mt-16 text-center text-muted">
          No gifts match these filters. Try fewer filters, or ask us on WhatsApp — we customise almost anything.
        </p>
      )}
    </>
  );
}
