import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ProductCard from "@/components/ProductCard";
import ReviewCards from "@/components/ReviewCards";
import ProductGallery from "@/components/product/ProductGallery";
import ProductOrder from "@/components/product/ProductOrder";
import { builtInProducts } from "@/content/catalog";
import { site } from "@/content/site";
import { getCatalog, visible } from "@/lib/catalog";
import { discount, fromPrice, priceLabel, rupees } from "@/lib/shop";

// Built-in products are prerendered; products added in the admin render on first visit, then stay cached.
export function generateStaticParams() {
  return builtInProducts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = visible(await getCatalog()).find((p) => p.slug === slug);
  if (!product) return { title: "Gift not found" };
  return {
    title: product.name,
    description: `${priceLabel(product)} · ${product.description}`.slice(0, 200),
    openGraph: { title: `${product.name} — ${site.name}`, images: product.images.slice(0, 1) },
  };
}

export default function ProductPage({ params }: PageProps<"/product/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[70vh] max-w-7xl px-4 py-10 sm:px-6" />}>
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/product/[slug]">, "params">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const products = visible(catalog);
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();
  const category = catalog.categories.find((c) => c.slug === product.category);
  const related = products.filter((p) => p.category === product.category && p.slug !== product.slug).slice(0, 4);
  const more = related.length < 4 ? products.filter((p) => p.featured && p.category !== product.category).slice(0, 4 - related.length) : [];
  const price = fromPrice(product);
  const off = discount(product);
  const reviews = catalog.reviews.filter((r) => r.product === product.slug);

  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => (i.startsWith("http") ? i : `${site.url}${i}`)),
    brand: { "@type": "Brand", name: site.name },
    ...(price !== null && {
      offers: { "@type": "Offer", priceCurrency: "INR", price, availability: "https://schema.org/InStock", url: `${site.url}/product/${product.slug}` },
    }),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/shop" className="hover:text-teal">
          Shop
        </Link>
        {category && (
          <>
            <span className="mx-2">/</span>
            <Link href={`/shop?c=${category.slug}`} className="hover:text-teal">
              {category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid gap-10 md:grid-cols-2 lg:gap-16">
        <ProductGallery images={product.images} name={product.name} badge={product.badge} />
        <div>
          <h1 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-3 flex flex-wrap items-baseline gap-x-3 text-xl font-semibold text-teal-deep">
            {priceLabel(product)}
            {off && (
              <>
                <span className="text-base font-normal text-muted line-through">MRP {rupees(off.mrp)}</span>
                <span className="rounded-full bg-teal px-2.5 py-0.5 text-xs font-bold text-white">Save {off.pct}%</span>
              </>
            )}
          </p>
          {product.description && <p className="mt-5 leading-relaxed text-muted">{product.description}</p>}
          {product.highlights.length > 0 && (
            <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <span className="mt-0.5 text-teal">✓</span>
                  {h}
                </li>
              ))}
            </ul>
          )}
          <ProductOrder product={product} giftWrap={catalog.settings.giftWrap} />
        </div>
      </div>

      <section className="mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">{reviews.length ? "What customers say" : "Reviews"}</h2>
          <Link href={`/review?product=${product.slug}`} className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-white">
            ★ Write a review
          </Link>
        </div>
        {reviews.length ? (
          <div className="mt-6">
            <ReviewCards reviews={reviews} products={[]} />
          </div>
        ) : (
          <p className="mt-3 text-muted">No reviews for this gift yet. Bought it? Be the first to tell others how it turned out.</p>
        )}
      </section>

      {related.length + more.length > 0 && (
        <section className="mt-24">
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">You may also like</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 md:grid-cols-4">
            {[...related, ...more].map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
