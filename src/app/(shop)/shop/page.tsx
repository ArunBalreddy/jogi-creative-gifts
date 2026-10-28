import type { Metadata } from "next";
import ShopBrowser from "@/components/ShopBrowser";
import { getCatalog, visible } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop all gifts",
  description: "Customised photo frames, crystal frames, photo lamps, photo rakhis, name pens and AI surprise videos. Order on WhatsApp.",
};

export default async function ShopPage() {
  const catalog = await getCatalog();
  const products = visible(catalog);
  const categories = catalog.categories.filter((c) => products.some((p) => p.category === c.slug));
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal">Shop</p>
      <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">All gifts</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Every gift is made for you. Pick one, add your details, and send the order on WhatsApp with your photos.
      </p>
      <ShopBrowser products={products} categories={categories} />
    </div>
  );
}
