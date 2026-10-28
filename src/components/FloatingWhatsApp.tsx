"use client";

import { useCart } from "./cart/CartProvider";
import { WhatsAppIcon } from "./icons";

/** Always-there chat bubble for questions that aren't an order yet. */
export default function FloatingWhatsApp() {
  const { whatsapp } = useCart();
  const text = "Hi JOGI Creative Gifts! I have a question about a gift.";
  return (
    <a
      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-30 flex items-center gap-2 rounded-full bg-wa p-3.5 text-white shadow-xl shadow-wa/30 transition-transform hover:scale-105 sm:bottom-6 sm:right-6 sm:px-5"
    >
      <WhatsAppIcon className="h-6 w-6" />
      <span className="hidden text-sm font-semibold sm:inline">Chat with us</span>
    </a>
  );
}
