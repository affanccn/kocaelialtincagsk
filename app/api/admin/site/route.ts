import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import type { SiteContent } from "@/lib/site-content";
import { getSiteContent, resetSiteContent, saveSiteContent } from "@/lib/site-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const site = await getSiteContent();
  return NextResponse.json({ site }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim. Lütfen giriş yapın." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<SiteContent>;
    const saved = await saveSiteContent(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ site: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ayarlar kaydedilemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const site = await resetSiteContent();
    revalidatePath("/", "layout");
    return NextResponse.json({ site });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Varsayılanlara sıfırlanamadı.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
