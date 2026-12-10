import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listStoredMatches, removeStoredMatch, updateMatchScore } from "@/lib/matches-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await listStoredMatches();
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}

export async function PATCH(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { id?: string; home?: number | null; away?: number | null };
    if (!body?.id) {
      return NextResponse.json({ error: "Maç ID gerekli." }, { status: 400 });
    }
    const clear = body.home === null || body.away === null || body.home === undefined || body.away === undefined;
    const score = clear ? undefined : { home: Number(body.home), away: Number(body.away) };
    const updated = await updateMatchScore(body.id, score);
    if (!updated) return NextResponse.json({ error: "Maç bulunamadı." }, { status: 404 });

    revalidatePath("/");
    revalidatePath("/maclar");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Skor güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Maç ID gerekli." }, { status: 400 });

  const ok = await removeStoredMatch(id);
  if (!ok) return NextResponse.json({ error: "Maç bulunamadı." }, { status: 404 });
  revalidatePath("/");
  revalidatePath("/maclar");
  return NextResponse.json({ ok: true });
}
