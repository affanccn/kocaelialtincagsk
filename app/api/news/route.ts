import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import type { NewsItem } from "@/content/site";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addNewsItem, listUploadedNews, removeNewsItem } from "@/lib/news-store";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
const ALLOWED_CATEGORIES = new Set<NewsItem["category"]>(["Duyuru", "Akademi", "Maç", "Kulüp"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function GET() {
  const items = await listUploadedNews();
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim. Lütfen giriş yapın." }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const title = String(form.get("title") ?? "");
    const rawCat = String(form.get("category") ?? "Duyuru") as NewsItem["category"];
    const category: NewsItem["category"] = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : "Duyuru";
    const date = String(form.get("date") ?? "");
    const excerpt = String(form.get("excerpt") ?? "");
    const bodyText = String(form.get("body") ?? "");
    const file = form.get("file");

    let imageBuffer: Buffer | undefined;
    let imageContentType: string | undefined;

    if (file instanceof File && file.size > 0) {
      if (!ALLOWED_TYPES.has(file.type)) {
        return NextResponse.json({ error: "Kapak görseli JPG, PNG veya WebP olmalıdır." }, { status: 400 });
      }
      if (file.size > MAX_BYTES) {
        return NextResponse.json({ error: "Görsel boyutu 8 MB'den büyük olamaz." }, { status: 400 });
      }
      imageBuffer = Buffer.from(await file.arrayBuffer());
      imageContentType = file.type === "image/jpg" ? "image/jpeg" : file.type;
    }

    const item = await addNewsItem({
      title,
      category,
      date,
      excerpt,
      bodyText,
      imageBuffer,
      imageContentType,
    });

    revalidatePath("/");
    revalidatePath("/haberler");
    revalidatePath(`/haberler/${item.slug}`);

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Haber eklenemedi.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Silinecek haber slug'ı gerekli." }, { status: 400 });
  }

  try {
    const ok = await removeNewsItem(slug);
    if (!ok) return NextResponse.json({ error: "Haber bulunamadı." }, { status: 404 });
    revalidatePath("/");
    revalidatePath("/haberler");
    revalidatePath(`/haberler/${slug}`);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Haber silinemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
