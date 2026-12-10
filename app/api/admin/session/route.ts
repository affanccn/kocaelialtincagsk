import { NextResponse } from "next/server";
import { clearAdminCookie, isAdminAuthenticated, setAdminCookie, verifyPassword } from "@/lib/admin-auth";
import { getStorageMode } from "@/lib/gallery-store";

export async function GET() {
  return NextResponse.json(
    {
      authenticated: isAdminAuthenticated(),
      storageMode: getStorageMode(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { password?: string };
    if (!body?.password || !verifyPassword(body.password)) {
      return NextResponse.json({ error: "Şifre hatalı." }, { status: 401 });
    }
    setAdminCookie();
    return NextResponse.json({ ok: true, storageMode: getStorageMode() });
  } catch {
    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  }
}

export async function DELETE() {
  clearAdminCookie();
  return NextResponse.json({ ok: true });
}
