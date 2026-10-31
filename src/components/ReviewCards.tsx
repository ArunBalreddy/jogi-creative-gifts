import Link from "next/link";
import type { Product, Review } from "@/content/catalog";

export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span className={`tracking-[0.15em] text-gold ${className}`} aria-label={`${rating} out of 5 stars`}>
      {"★".repeat(rating)}
      <span className="text-ink/15">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

/** Real customer reviews, added by the shop in /admin. */
export default function ReviewCards({ reviews, products }: { reviews: Review[]; products: Product[] }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {reviews.map((r) => {
        const product = products.find((p) => p.slug === r.product);
        return (
          <figure key={r.id} className="flex flex-col rounded-3xl border border-line bg-white p-6">
            <Stars rating={r.rating} />
            <blockquote className="mt-3 flex-1 leading-relaxed text-ink/85">“{r.text}”</blockquote>
            <figcaption className="mt-5 flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold/30 font-display font-semibold text-plum">
                {r.name.trim()[0]?.toUpperCase()}
              </span>
              <span className="min-w-0 text-sm">
                <b className="block">{r.name}</b>
                <span className="text-muted">
                  {r.place}
                  {product && (
                    <>
                      {r.place && " · "}
                      <Link href={`/product/${product.slug}`} className="underline-offset-2 hover:text-teal hover:underline">
                        {product.name}
                      </Link>
                    </>
                  )}
                </span>
              </span>
            </figcaption>
          </figure>
        );
      })}
    </div>
  );
}
