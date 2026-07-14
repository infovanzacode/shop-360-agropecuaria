import { NextRequest, NextResponse } from "next/server";
import {
  getProduct,
  updateProduct,
  deleteProduct,
  type ProductInput,
} from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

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

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const product = await getProduct(Number(id));
  if (!product) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const input = parseInput(body);
  if (!input.name) {
    return NextResponse.json({ error: "El nombre es obligatorio" }, { status: 400 });
  }
  const product = await updateProduct(Number(id), input);
  if (!product) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const { id } = await params;
  const ok = await deleteProduct(Number(id));
  if (!ok) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
