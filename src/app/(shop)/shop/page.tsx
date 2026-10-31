import type { Metadata } from "next";
import { Suspense } from "react";
import ShopBrowser from "@/components/ShopBrowser";
import { OCCASIONS, RECIPIENTS } from "@/content/catalog";
import { getCatalog, visible } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop all gifts",
  description: "Customised photo frames, crystal frames, photo lamps, photo rakhis, name pens and AI surprise videos. Shop by occasion, person or budget and order on WhatsApp.",
};

export default async function ShopPage() {
  const catalog = await getCatalog();
  const products = visible(catalog);
  const categories = catalog.categories.filter((c) => products.some((p) => p.category === c.slug));
  const occasions = OCCASIONS.filter((o) => products.some((p) => p.occasions?.includes(o.slug)));
  const recipients = RECIPIENTS.filter((r) => products.some((p) => p.recipients?.includes(r.slug)));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Shop</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">All gifts</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Every gift is made for you. Pick one, add your details, and send the order on WhatsApp with your photos.
      </p>
      {/* Filters read the URL, which is only known in the browser. */}
      <Suspense fallback={<div className="mt-8 h-40" />}>
        <ShopBrowser products={products} categories={categories} occasions={occasions} recipients={recipients} />
      </Suspense>
    </div>
  );
}
