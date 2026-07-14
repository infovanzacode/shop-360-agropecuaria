"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/components/cart-provider";
import { formatARS } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const hasVariants = product.variants.length > 0;
  const [variant, setVariant] = useState<string | null>(
    hasVariants ? product.variants[0] : null
  );
  const [justAdded, setJustAdded] = useState(false);

  function handleAdd() {
    if (!product.available) return;
    add(product, variant, 1);
    toast.success("Agregado al pedido", {
      description: `${product.name}${variant ? ` · ${variant}` : ""}`,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Image
          src={product.image || "/products/placeholder.jpg"}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Badge className="absolute left-3 top-3 border-0 bg-brand-600/95 text-white shadow-sm">
          {product.category}
        </Badge>
        {product.featured && (
          <Badge className="absolute right-3 top-3 border-0 bg-gold-500 text-brand-950 shadow-sm">
            Destacado
          </Badge>
        )}
        {!product.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded-full bg-slate-900 px-4 py-1.5 text-sm font-semibold text-white">
              Sin stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold leading-snug text-slate-900">
          {product.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
          {product.description}
        </p>

        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-end justify-between gap-2">
            <span className="text-xl font-bold text-brand-700">
              {formatARS(product.price)}
            </span>
          </div>

          {hasVariants && (
            <Select
              value={variant ?? undefined}
              onValueChange={(v) => setVariant(v)}
            >
              <SelectTrigger className="mb-2 w-full" size="sm">
                <SelectValue placeholder="Elegí presentación" />
              </SelectTrigger>
              <SelectContent>
                {product.variants.map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <Button
            onClick={handleAdd}
            disabled={!product.available}
            className="w-full bg-brand-600 hover:bg-brand-700"
          >
            {justAdded ? (
              <>
                <Check className="size-4" /> Agregado
              </>
            ) : (
              <>
                <Plus className="size-4" /> Agregar
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
