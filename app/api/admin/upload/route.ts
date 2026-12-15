import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getStorageMode, uploadCloudAsset } from "@/lib/storage";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

const ALLOWED_FOLDERS = new Set(["brand", "kits", "sponsors", "staff", "players", "news", "gallery"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(req: Request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Yetkisiz erişim. Lütfen giriş yapın." }, { status: 401 });
  }

  const mode = getStorageMode();
  if (mode === "unconfigured-cloud") {
    return NextResponse.json(
      { error: "Firebase Storage aktif değil. Firebase Console > Build > Storage bölümünden etkinleştirin." },
      { status: 500 },
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const rawFolder = String(form.get("folder") ?? "brand").trim();
    const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : "brand";

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Görsel dosyası seçilmedi." }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json({ error: "Yalnızca JPG, PNG, WebP veya SVG yüklenebilir." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Dosya boyutu 8 MB'den büyük olamaz." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const id = `${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
    const filename = `${id}.${ext}`;
    const contentType = file.type === "image/jpg" ? "image/jpeg" : file.type;

    let url = "";
    if (mode === "firebase") {
      url = await uploadCloudAsset(`uploads/${folder}/${filename}`, buffer, contentType);
    } else {
      const dir = path.join(process.cwd(), "public", "uploads", folder);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(path.join(dir, filename), buffer);
      url = `/uploads/${folder}/${filename}`;
    }

    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Görsel yüklenemedi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
