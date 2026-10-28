"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "./cart/CartProvider";
import { CloseIcon, WhatsAppIcon } from "./icons";

const links = [
  { href: "/shop", label: "Shop all" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how-to-order", label: "How to order" },
  { href: "/#visit", label: "Visit us" },
];

export default function MobileNav() {
  const [open, setOpen] = useState(false);
  const { whatsapp } = useCart();
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Menu" className="rounded-full p-2.5 hover:bg-sand">
        {open ? (
          <CloseIcon className="h-6 w-6" />
        ) : (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        )}
      </button>
      {open && (
        <nav className="absolute inset-x-0 top-full border-b border-line bg-background px-4 pb-6 pt-2 shadow-lg">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 text-lg font-medium">
              {l.label}
            </Link>
          ))}
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener"
            className="mt-5 flex items-center justify-center gap-2 rounded-full bg-wa py-3 font-semibold text-white"
          >
            <WhatsAppIcon /> Chat on WhatsApp
          </a>
        </nav>
      )}
    </div>
  );
}
