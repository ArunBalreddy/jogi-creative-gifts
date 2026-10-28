"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { lineKey, type CartLine } from "@/lib/shop";

type Cart = {
  lines: CartLine[];
  count: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  add: (line: Omit<CartLine, "key">) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  whatsapp: string;
  siteUrl: string;
};

const CartContext = createContext<Cart | null>(null);
const STORAGE_KEY = "jogi-cart";

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside <CartProvider>");
  return cart;
}

export default function CartProvider({
  children,
  whatsapp,
  siteUrl,
}: {
  children: React.ReactNode;
  whatsapp: string;
  siteUrl: string;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);

  // The cart lives only in this browser (no accounts), and survives reloads.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from localStorage after hydration
      if (Array.isArray(saved)) setLines(saved.filter((l) => l && typeof l.key === "string" && l.qty > 0));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines, loaded]);

  const add = useCallback((line: Omit<CartLine, "key">) => {
    const key = lineKey(line);
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(99, l.qty + line.qty) } : l));
      return [...prev, { ...line, key }];
    });
  }, []);
  const setQty = useCallback(
    (key: string, qty: number) => setLines((prev) => prev.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(99, qty)) } : l))),
    [],
  );
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((n, l) => n + l.qty, 0), open, setOpen, add, setQty, remove, clear, whatsapp, siteUrl }),
    [lines, open, add, setQty, remove, clear, whatsapp, siteUrl],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
