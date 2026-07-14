"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart-provider";

export function Navbar() {
  const { totalQty, setOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <Image
            src="/logo.png"
            alt="Agropecuaria 360"
            width={38}
            height={38}
            className="size-9 object-contain"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-brand-800">
              Agropecuaria 360
            </p>
            <p className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
              Tienda de insumos
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <a href="#catalogo" className="hover:text-brand-700">
            Catálogo
          </a>
          <a href="#nosotros" className="hover:text-brand-700">
            Nosotros
          </a>
          <a href="#contacto" className="hover:text-brand-700">
            Contacto
          </a>
        </nav>

        <button
          onClick={() => setOpen(true)}
          className="relative flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          <ShoppingCart className="size-4" />
          <span className="hidden sm:inline">Pedido</span>
          {totalQty > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-gold-500 text-[11px] font-bold text-brand-950">
              {totalQty}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
