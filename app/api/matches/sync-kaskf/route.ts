import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { fetchLatestKaskfMatches, parseKaskfExcel } from "@/lib/kaskf";
import { mergeMatches } from "@/lib/matches-store";

export const dynamic = "force-dynamic";

/**
 * POST /api/matches/sync-kaskf
 * - JSON / boş gövde: KASKF Haftalık Program sayfasından en güncel Excel'i otomatik çeker.
 * - multipart/form-data (file): Kullanıcının KASKF'den indirdiği .xls / .xlsx dosyasını ayrıştırır.
 */
export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim. Lütfen giriş yapın." }, { status: 401 });
  }

  try {
    const contentType = req.headers.get("content-type") ?? "";
    let fileName = "";
    let found;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Excel dosyası (.xls / .xlsx) seçilmedi." }, { status: 400 });
      }
      fileName = file.name;
      const buf = Buffer.from(await file.arrayBuffer());
      found = parseKaskfExcel(buf);
    } else {
      const res = await fetchLatestKaskfMatches();
      fileName = res.fileName;
      found = res.matches;
    }

    if (found.length === 0) {
      return NextResponse.json(
        {
          fileName,
          foundCount: 0,
          addedCount: 0,
          message: `"${fileName}" dosyasında Altınçağ maçı bulunamadı (bu hafta BAY olabilir).`,
        },
        { status: 200 },
      );
    }

    const merged = await mergeMatches(found);
    revalidatePath("/");
    revalidatePath("/maclar");

    return NextResponse.json({
      fileName,
      foundCount: found.length,
      addedCount: merged.addedCount,
      items: merged.matches,
      message: `"${fileName}" dosyasından ${found.length} Altınçağ maçı bulundu (${merged.addedCount} yeni eklendi).`,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "KASKF senkronizasyonu başarısız.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
