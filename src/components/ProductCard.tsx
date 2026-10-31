import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/content/catalog";
import { discount, priceLabel, rupees } from "@/lib/shop";
import { GiftIcon } from "./icons";

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const image = product.images[0];
  const off = discount(product);
  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-sand">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="confetti grid h-full place-items-center text-plum/50">
            <GiftIcon className="h-14 w-14" />
          </div>
        )}
        {off && (
          <span className="absolute right-3 top-3 rounded-full bg-teal px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">{off.pct}% off</span>
        )}
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink shadow-sm">
            {product.badge}
          </span>
        )}
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="font-medium leading-snug text-ink group-hover:text-teal">{product.name}</h3>
        <p className={`mt-1 text-sm ${product.price === null && !product.options.length ? "text-muted" : "font-semibold text-teal-deep"}`}>
          {priceLabel(product)}
          {off && <span className="ml-2 text-xs font-normal text-muted line-through">{rupees(off.mrp)}</span>}
        </p>
      </div>
    </Link>
  );
}
