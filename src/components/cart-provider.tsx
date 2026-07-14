"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import type { CartItem, Product } from "@/lib/types";

const STORAGE_KEY = "shop360_cart";

interface CartContext {
  items: CartItem[];
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (p: Product, variant: string | null, qty?: number) => void;
  remove: (id: number, variant: string | null) => void;
  setQty: (id: number, variant: string | null, qty: number) => void;
  clear: () => void;
  totalQty: number;
  totalPrice: number;
}

const Ctx = createContext<CartContext | null>(null);

function sameLine(a: CartItem, id: number, variant: string | null) {
  return a.id === id && (a.variant ?? null) === (variant ?? null);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Cargar de localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* noop */
    }
    setHydrated(true);
  }, []);

  // Persistir
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* noop */
    }
  }, [items, hydrated]);

  const add = useCallback(
    (p: Product, variant: string | null, qty = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex((it) => sameLine(it, p.id, variant));
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
          return copy;
        }
        return [
          ...prev,
          {
            id: p.id,
            name: p.name,
            price: p.price,
            image: p.image,
            variant,
            qty,
          },
        ];
      });
    },
    []
  );

  const remove = useCallback((id: number, variant: string | null) => {
    setItems((prev) => prev.filter((it) => !sameLine(it, id, variant)));
  }, []);

  const setQty = useCallback(
    (id: number, variant: string | null, qty: number) => {
      setItems((prev) =>
        prev
          .map((it) =>
            sameLine(it, id, variant) ? { ...it, qty: Math.max(0, qty) } : it
          )
          .filter((it) => it.qty > 0)
      );
    },
    []
  );

  const clear = useCallback(() => setItems([]), []);

  const totalQty = useMemo(
    () => items.reduce((a, it) => a + it.qty, 0),
    [items]
  );
  const totalPrice = useMemo(
    () => items.reduce((a, it) => a + it.qty * it.price, 0),
    [items]
  );

  const value: CartContext = {
    items,
    open,
    setOpen,
    add,
    remove,
    setQty,
    clear,
    totalQty,
    totalPrice,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
