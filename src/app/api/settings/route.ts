import { NextRequest, NextResponse } from "next/server";
import { getSetting, setSetting } from "@/lib/db";
import { isAuthed } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const wa_number = (await getSetting("wa_number")) || "";
  const store_name = (await getSetting("store_name")) || "";
  return NextResponse.json({ wa_number, store_name });
}

export async function PUT(req: NextRequest) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  if (typeof body.wa_number === "string") {
    const clean = body.wa_number.replace(/[^0-9]/g, "");
    await setSetting("wa_number", clean);
  }
  if (typeof body.store_name === "string") {
    await setSetting("store_name", body.store_name.trim());
  }
  const wa_number = (await getSetting("wa_number")) || "";
  const store_name = (await getSetting("store_name")) || "";
  return NextResponse.json({ wa_number, store_name });
}
