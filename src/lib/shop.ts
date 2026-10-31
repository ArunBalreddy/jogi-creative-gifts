// Shared by the storefront (client) and the server: prices, cart lines and the WhatsApp order text.
import type { Product } from "@/content/catalog";

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Lowest known price across the product and its option values, or null if it's on request. */
export function fromPrice(p: Product): number | null {
  const prices = [p.price, ...p.options.flatMap((o) => o.values.map((v) => v.price))].filter(
    (n): n is number => typeof n === "number",
  );
  return prices.length ? Math.min(...prices) : null;
}

export function priceLabel(p: Product) {
  const from = fromPrice(p);
  if (from === null) return "Price on request";
  const varies = p.options.some((o) => o.values.some((v) => typeof v.price === "number" && v.price !== from));
  if (p.priceNote) return `${rupees(from)} ${p.priceNote}`;
  return varies ? `From ${rupees(from)}` : rupees(from);
}

/** "Save 35%" style discount when an MRP higher than the price is set. */
export function discount(p: Product): { mrp: number; pct: number } | null {
  const from = fromPrice(p);
  if (!p.mrp || from === null || p.mrp <= from) return null;
  return { mrp: p.mrp, pct: Math.round(((p.mrp - from) / p.mrp) * 100) };
}

/** Unit price for the chosen options: the last chosen option with a price wins, else the base price. */
export function unitPrice(p: Product, choices: Record<string, string>): number | null {
  let price = p.price;
  for (const o of p.options) {
    const v = o.values.find((x) => x.label === choices[o.name]);
    if (v && typeof v.price === "number") price = v.price;
  }
  return price;
}

export type CartLine = {
  key: string;
  slug: string;
  name: string;
  image?: string;
  choices: Record<string, string>;
  name_text?: string;
  message?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  photos: number;
  qty: number;
  unit: number | null;
};

export const lineKey = (l: Omit<CartLine, "key" | "qty">) =>
  [l.slug, JSON.stringify(l.choices), l.name_text ?? "", l.message ?? "", l.giftWrap ? "wrap" : "", l.giftMessage ?? ""].join("|");

export type Customer = { name: string; phone: string; city: string; delivery: "pickup" | "courier"; date: string };

/** The message that lands in the shop's WhatsApp. Plain text with WhatsApp *bold*. */
export function orderMessage(lines: CartLine[], c: Customer, siteUrl: string) {
  const out: string[] = ["Hi JOGI Creative Gifts! I'd like to order:", ""];
  let total = 0;
  let unknown = false;
  lines.forEach((l, i) => {
    const sub = l.unit === null ? null : l.unit * l.qty;
    if (sub === null) unknown = true;
    else total += sub;
    out.push(`*${i + 1}. ${l.name}* × ${l.qty}${sub === null ? " — price to confirm" : ` — ${rupees(sub)}`}`);
    for (const [k, v] of Object.entries(l.choices)) out.push(`   ${k}: ${v}`);
    if (l.name_text) out.push(`   Name/text: ${l.name_text}`);
    if (l.message) out.push(`   Note: ${l.message}`);
    if (l.giftWrap) out.push("   🎁 Gift wrap: Yes");
    if (l.giftMessage) out.push(`   💌 Gift card message: ${l.giftMessage}`);
    if (l.photos > 0) out.push(`   📸 I'll send ${l.photos === 1 ? "1 photo" : `${l.photos} photos`} here`);
    out.push(`   ${siteUrl}/product/${l.slug}`);
  });
  out.push("");
  if (total > 0) out.push(`*Total: ${rupees(total)}${unknown ? " + items to confirm" : ""}* (plus delivery, if any)`);
  out.push(`Delivery: ${c.delivery === "pickup" ? "I'll pick up at the Tandur shop" : `Courier to ${c.city || "my city"}`}`);
  if (c.date) out.push(`Needed by: ${formatDate(c.date)}`);
  out.push(`Name: ${c.name}`);
  if (c.phone) out.push(`Phone: ${c.phone}`);
  return out.join("\n");
}

export const waLink = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

/** "2026-11-14" → "Sat, 14 Nov 2026" */
export function formatDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
