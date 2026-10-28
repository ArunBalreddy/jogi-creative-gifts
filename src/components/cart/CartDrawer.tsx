"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, GiftIcon, WhatsAppIcon } from "@/components/icons";
import { orderMessage, rupees, waLink, type Customer } from "@/lib/shop";
import { useCart } from "./CartProvider";

const input =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/70 focus:border-teal focus:outline-none";

export default function CartDrawer() {
  const { lines, open, setOpen, setQty, remove, clear, whatsapp, siteUrl } = useCart();
  const [customer, setCustomer] = useState<Customer>({ name: "", phone: "", city: "", delivery: "pickup", date: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  // Remember the customer's details for next time (this browser only).
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("jogi-customer") ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore after hydration
      if (saved && typeof saved.name === "string") setCustomer((c) => ({ ...c, ...saved, date: "" }));
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!open) return null;

  const known = lines.filter((l) => l.unit !== null);
  const total = known.reduce((n, l) => n + (l.unit ?? 0) * l.qty, 0);
  const hasUnknown = known.length !== lines.length;
  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => setCustomer((c) => ({ ...c, [k]: v }));

  function send() {
    if (!customer.name.trim()) return setError("Please add your name so we know who's ordering.");
    if (customer.delivery === "courier" && !customer.city.trim()) return setError("Please add your city for courier delivery.");
    setError("");
    try {
      localStorage.setItem("jogi-customer", JSON.stringify({ ...customer, date: "" }));
    } catch {}
    window.open(waLink(whatsapp, orderMessage(lines, customer, siteUrl)), "_blank", "noopener");
    setSent(true);
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Your order">
      <button aria-label="Close" className="backdrop absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <div
        ref={panel}
        tabIndex={-1}
        className="drawer absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-background shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-display text-xl font-semibold">Your order</h2>
          <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-full p-2 hover:bg-sand">
            <CloseIcon />
          </button>
        </div>

        {sent ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-wa/10 text-wa">
              <WhatsAppIcon className="h-8 w-8" />
            </span>
            <h3 className="font-display text-2xl font-semibold">Almost done!</h3>
            <p className="text-sm leading-relaxed text-muted">
              Tap <b className="text-ink">Send</b> in WhatsApp, then attach your photos in the same chat. We&apos;ll reply with a
              design preview and payment details.
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <button onClick={() => setSent(false)} className="rounded-full border border-line px-5 py-2.5 text-sm font-medium hover:bg-sand">
                WhatsApp didn&apos;t open?
              </button>
              <button
                onClick={() => {
                  clear();
                  setSent(false);
                  setOpen(false);
                }}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-deep"
              >
                Done — clear my cart
              </button>
            </div>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-gold/20 text-plum">
              <GiftIcon className="h-8 w-8" />
            </span>
            <p className="text-muted">Your cart is empty.</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white hover:bg-teal-deep">
              Browse gifts
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-3 py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {l.image && <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="font-medium leading-snug hover:text-teal">
                        {l.name}
                      </Link>
                      <button onClick={() => remove(l.key)} className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline">
                        Remove
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {[...Object.entries(l.choices).map(([k, v]) => `${k}: ${v}`), l.name_text && `“${l.name_text}”`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line bg-white">
                        <button aria-label="One less" onClick={() => setQty(l.key, l.qty - 1)} className="px-3 py-1 text-lg leading-none">
                          −
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums">{l.qty}</span>
                        <button aria-label="One more" onClick={() => setQty(l.key, l.qty + 1)} className="px-3 py-1 text-lg leading-none">
                          +
                        </button>
                      </div>
                      <span className="text-sm font-semibold">{l.unit === null ? "On request" : rupees(l.unit * l.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-line bg-white/60 px-5 py-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">Estimated total</span>
                <span className="font-display text-xl font-semibold">
                  {total > 0 ? rupees(total) : "—"}
                  {hasUnknown && <span className="ml-1 text-xs font-normal text-muted">+ items on request</span>}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input aria-label="Your name" placeholder="Your name *" value={customer.name} onChange={(e) => set("name", e.target.value)} className={input} />
                <input
                  aria-label="Phone (optional)"
                  placeholder="Phone (optional)"
                  inputMode="tel"
                  value={customer.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  className={input}
                />
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm" role="radiogroup" aria-label="Delivery">
                {(["pickup", "courier"] as const).map((d) => (
                  <button
                    key={d}
                    role="radio"
                    aria-checked={customer.delivery === d}
                    onClick={() => set("delivery", d)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${
                      customer.delivery === d ? "border-teal bg-teal/5 text-teal-deep" : "border-line bg-white text-muted"
                    }`}
                  >
                    <span className="block font-medium text-ink">{d === "pickup" ? "Pick up in Tandur" : "Courier to me"}</span>
                    <span className="text-xs">{d === "pickup" ? "Free, at our shop" : "All over India"}</span>
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {customer.delivery === "courier" && (
                  <input aria-label="City" placeholder="City / PIN code *" value={customer.city} onChange={(e) => set("city", e.target.value)} className={input} />
                )}
                <label className={customer.delivery === "courier" ? "" : "col-span-2"}>
                  <span className="sr-only">Needed by (optional)</span>
                  <input
                    type="date"
                    value={customer.date}
                    min={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => set("date", e.target.value)}
                    className={`${input} ${customer.date ? "" : "text-muted"}`}
                    title="Needed by (optional)"
                  />
                </label>
              </div>
              {error && (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              )}
              <button
                onClick={send}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-wa py-3.5 font-semibold text-white shadow-lg shadow-wa/25 transition-transform hover:scale-[1.01] active:scale-100"
              >
                <WhatsAppIcon /> Send order on WhatsApp
              </button>
              <p className="text-center text-xs text-muted">No payment now — we confirm the design and price in chat first.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
