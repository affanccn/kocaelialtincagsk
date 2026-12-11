import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addGalleryPhoto, listUploadedGallery, removeGalleryPhoto, updateGalleryCaption } from "@/lib/gallery-store";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/jpg"]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function GET() {
  const items = await listUploadedGallery();
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim. Lütfen giriş yapın." }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const caption = String(form.get("caption") ?? "");
    const ratio = Number(form.get("ratio") ?? "1");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Görsel dosyası bulunamadı." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Yalnızca JPG, PNG veya WebP görsel yüklenebilir." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Dosya boyutu 8 MB'den büyük olamaz." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const item = await addGalleryPhoto({
      buffer: Buffer.from(arrayBuffer),
      contentType: file.type === "image/jpg" ? "image/jpeg" : file.type,
      caption,
      ratio,
    });

    revalidatePath("/");
    revalidatePath("/galeri");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Yükleme başarısız oldu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { id?: string; caption?: string };
    if (!body?.id) {
      return NextResponse.json({ error: "Görsel ID'si gerekli." }, { status: 400 });
    }
    const updated = await updateGalleryCaption(body.id, String(body.caption ?? ""));
    if (!updated) return NextResponse.json({ error: "Görsel bulunamadı." }, { status: 404 });
    revalidatePath("/");
    revalidatePath("/galeri");
    return NextResponse.json({ item: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Açıklama güncellenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Silinecek görsel ID'si gerekli." }, { status: 400 });
  }

  try {
    const ok = await removeGalleryPhoto(id);
    if (!ok) return NextResponse.json({ error: "Görsel bulunamadı." }, { status: 404 });
    revalidatePath("/");
    revalidatePath("/galeri");
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Silme işlemi başarısız.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
