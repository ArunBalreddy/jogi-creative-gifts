"use client";

import { BagIcon } from "@/components/icons";
import { useCart } from "./CartProvider";

export default function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button
      onClick={() => setOpen(true)}
      className="relative flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium hover:bg-sand"
      aria-label={`Open cart${count ? `, ${count} item${count === 1 ? "" : "s"}` : ""}`}
    >
      <BagIcon className="h-6 w-6" />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="absolute -top-0.5 left-6 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[11px] font-bold text-ink">
          {count}
        </span>
      )}
    </button>
  );
}
