import { NextResponse } from "next/server";
import {
  clearAdminCookie,
  isAdminAuthenticated,
  isUsingDefaultPassword,
  setAdminCookie,
  verifyPassword,
} from "@/lib/admin-auth";
import { getStorageMode } from "@/lib/gallery-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = isAdminAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      storageMode: getStorageMode(),
      defaultPassword: authenticated ? isUsingDefaultPassword() : undefined,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: string };
    if (!body?.password || !verifyPassword(body.password)) {
      // Kaba kuvvet denemelerini yavaşlatmak için kısa bekleme
      await new Promise((r) => setTimeout(r, 800));
      return NextResponse.json({ error: "Şifre hatalı." }, { status: 401 });
    }
    setAdminCookie();
    return NextResponse.json({
      ok: true,
      storageMode: getStorageMode(),
      defaultPassword: isUsingDefaultPassword(),
    });
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
}

export async function DELETE() {
  clearAdminCookie();
  return NextResponse.json({ ok: true });
}
