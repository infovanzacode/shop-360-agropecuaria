"use client";

import Image from "next/image";
import { Minus, Plus, Trash2, ShoppingCart, MessageCircle } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatARS } from "@/lib/format";

export function CartSheet({ wa }: { wa: string }) {
  const { items, open, setOpen, setQty, remove, totalPrice, totalQty, clear } =
    useCart();

  function checkout() {
    if (items.length === 0) return;
    let msg =
      "¡Hola! 🌱 Quiero hacer este pedido desde la tienda Agropecuaria 360:\n\n";
    for (const it of items) {
      const line = `• ${it.qty}x ${it.name}${
        it.variant ? ` (${it.variant})` : ""
      } — ${formatARS(it.price * it.qty)}`;
      msg += line + "\n";
    }
    msg += `\n*Total estimado: ${formatARS(totalPrice)}*\n\n`;
    msg += "¿Me confirman disponibilidad, formas de pago y envío? ¡Gracias!";
    const url = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b border-slate-100">
          <SheetTitle className="flex items-center gap-2 text-lg">
            <ShoppingCart className="size-5 text-brand-600" />
            Tu pedido
            {totalQty > 0 && (
              <span className="ml-1 rounded-full bg-brand-100 px-2 py-0.5 text-sm font-medium text-brand-700">
                {totalQty}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-slate-100">
              <ShoppingCart className="size-7 text-slate-400" />
            </div>
            <p className="font-medium text-slate-700">Tu pedido está vacío</p>
            <p className="text-sm text-slate-500">
              Agregá productos del catálogo para empezar.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="flex flex-col gap-3">
              {items.map((it) => (
                <li
                  key={`${it.id}-${it.variant ?? ""}`}
                  className="flex gap-3 rounded-xl border border-slate-100 p-2.5"
                >
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <Image
                      src={it.image || "/products/placeholder.jpg"}
                      alt={it.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="line-clamp-2 text-sm font-medium leading-snug text-slate-900">
                      {it.name}
                    </p>
                    {it.variant && (
                      <p className="text-xs text-slate-500">{it.variant}</p>
                    )}
                    <div className="mt-auto flex items-center justify-between pt-1">
                      <div className="flex items-center rounded-lg border border-slate-200">
                        <button
                          onClick={() =>
                            setQty(it.id, it.variant, it.qty - 1)
                          }
                          className="flex size-7 items-center justify-center text-slate-600 hover:text-brand-700"
                          aria-label="Restar"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-medium">
                          {it.qty}
                        </span>
                        <button
                          onClick={() =>
                            setQty(it.id, it.variant, it.qty + 1)
                          }
                          className="flex size-7 items-center justify-center text-slate-600 hover:text-brand-700"
                          aria-label="Sumar"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-slate-900">
                        {formatARS(it.price * it.qty)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => remove(it.id, it.variant)}
                    className="self-start text-slate-400 transition-colors hover:text-red-500"
                    aria-label="Quitar"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
            <button
              onClick={clear}
              className="mt-3 text-xs text-slate-400 underline-offset-2 hover:text-red-500 hover:underline"
            >
              Vaciar pedido
            </button>
          </div>
        )}

        {items.length > 0 && (
          <SheetFooter className="border-t border-slate-100 bg-slate-50">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm text-slate-500">Total estimado</span>
              <span className="text-xl font-bold text-slate-900">
                {formatARS(totalPrice)}
              </span>
            </div>
            <Button
              onClick={checkout}
              className="w-full bg-[#25D366] py-6 text-base font-semibold hover:bg-[#1ebe5a]"
            >
              <MessageCircle className="size-5" />
              Finalizar pedido por WhatsApp
            </Button>
            <p className="text-center text-xs text-slate-400">
              El precio final y el envío se confirman por WhatsApp.
            </p>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
