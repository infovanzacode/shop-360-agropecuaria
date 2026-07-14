import { NextRequest, NextResponse } from "next/server";
import { getProducts, createProduct, type ProductInput } from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const products = await getProducts();
  return NextResponse.json(products);
}

function parseInput(body: Record<string, unknown>): ProductInput {
  return {
    name: String(body.name ?? "").trim(),
    description: String(body.description ?? "").trim(),
    price: Number(body.price) || 0,
    category: String(body.category ?? "").trim(),
    image: String(body.image ?? "").trim(),
    variants: Array.isArray(body.variants)
      ? body.variants.map((v) => String(v).trim()).filter(Boolean)
      : String(body.variants ?? "")
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean),
    available: body.available !== false,
    featured: body.featured === true,
  };
}

export async function POST(req: NextRequest) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const input = parseInput(body);
  if (!input.name) {
    return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
  }
  const product = await createProduct(input);
  return NextResponse.json(product, { status: 201 });
}
