"use client";

import { useMemo, useState } from "react";
import { Leaf, Truck, ShieldCheck, MessageCircle } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { CartSheet } from "@/components/cart-sheet";
import { ProductCard } from "@/components/product-card";
import { CATEGORIES } from "@/lib/types";
import type { Product } from "@/lib/types";

export function Storefront({
  products,
  wa,
}: {
  products: Product[];
  wa: string;
}) {
  const [cat, setCat] = useState<string>("Todos");

  const cats = useMemo(() => {
    const present = new Set(products.map((p) => p.category));
    return ["Todos", ...CATEGORIES.filter((c) => present.has(c))];
  }, [products]);

  const filtered = useMemo(
    () => (cat === "Todos" ? products : products.filter((p) => p.category === cat)),
    [products, cat]
  );

  return (
    <>
      <Navbar />
      <CartSheet wa={wa} />

      {/* Hero */}
      <section className="hero-gradient relative overflow-hidden text-white">
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-widest text-brand-200">
            <Leaf className="size-3.5" /> Plataforma Agropecuaria 360
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Todo para el campo,
            <br />
            <span className="text-brand-300">a un mensaje de distancia.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-brand-100/80">
            Semillas, fertilizantes, agroquímicos, herramientas e insumos
            ganaderos. Armá tu pedido y coordinalo por WhatsApp en segundos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#catalogo"
              className="rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-900/40 transition-colors hover:bg-brand-400"
            >
              Ver catálogo
            </a>
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <MessageCircle className="size-4" /> Consultanos
            </a>
          </div>

          <div className="mt-14 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Leaf, t: "Insumos certificados", d: "Calidad para tu producción" },
              { icon: Truck, t: "Envíos a coordinar", d: "A todo el país" },
              { icon: ShieldCheck, t: "Asesoramiento real", d: "Te ayudamos a elegir" },
            ].map((f) => (
              <div
                key={f.t}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
              >
                <f.icon className="size-5 text-brand-300" />
                <p className="mt-2 text-sm font-semibold">{f.t}</p>
                <p className="text-xs text-brand-100/70">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Catálogo */}
      <main id="catalogo" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Catálogo de productos
            </h2>
            <p className="mt-1 text-slate-500">
              {filtered.length} producto{filtered.length === 1 ? "" : "s"}{" "}
              disponible{filtered.length === 1 ? "" : "s"}
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                cat === c
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="py-20 text-center text-slate-400">
            No hay productos en esta categoría.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>

      {/* Nosotros */}
      <section id="nosotros" className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Un ecosistema pensado para el productor
            </h2>
            <p className="mt-4 text-slate-600">
              La Plataforma Agropecuaria 360 unifica educación, producción,
              comercialización y finanzas. Nuestra tienda es tu acceso directo a
              insumos de calidad, con el respaldo y el asesoramiento de todo el
              ecosistema.
            </p>
            <p className="mt-3 font-medium text-brand-700">
              Control Total, Rentabilidad Real.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { n: "4", l: "pilares estratégicos" },
              { n: "100%", l: "insumos para el campo" },
              { n: "WhatsApp", l: "pedidos directos" },
              { n: "LATAM", l: "alcance regional" },
            ].map((s) => (
              <div
                key={s.l}
                className="rounded-2xl border border-slate-200 bg-white p-6"
              >
                <p className="text-2xl font-bold text-brand-700">{s.n}</p>
                <p className="text-sm text-slate-500">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        id="contacto"
        className="bg-brand-950 text-brand-100/80"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-12 text-center sm:px-6">
          <p className="text-lg font-bold text-white">Agropecuaria 360</p>
          <p className="max-w-md text-sm">
            Tienda de insumos agropecuarios. Hacé tu pedido y coordinamos todo
            por WhatsApp.
          </p>
          <a
            href={`https://wa.me/${wa}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1ebe5a]"
          >
            <MessageCircle className="size-4" /> Escribinos por WhatsApp
          </a>
          <p className="mt-4 text-xs text-brand-100/50">
            © {new Date().getFullYear()} Plataforma Agropecuaria 360 · Hecho por
            VanzaCode
          </p>
        </div>
      </footer>

      {/* WhatsApp flotante */}
      <a
        href={`https://wa.me/${wa}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-5 right-5 z-30 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition-transform hover:scale-105"
      >
        <MessageCircle className="size-7" />
      </a>
    </>
  );
}
