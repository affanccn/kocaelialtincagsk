import fs from "node:fs";
import path from "node:path";
import { PRE_REGISTER_QR_FILE } from "@/content/site";

/**
 * public/ klasöründe ön kayıt QR görselini bulur (build sırasında çalışır).
 * Önce content/site.ts içindeki PRE_REGISTER_QR_FILE aranır; yoksa adında
 * "qr" geçen ilk görsel kullanılır. Hiçbiri yoksa null döner.
 */
export function findQrImage(): string | null {
  const publicDir = path.join(process.cwd(), "public");
  try {
    if (fs.existsSync(path.join(publicDir, PRE_REGISTER_QR_FILE))) {
      return `/${encodeURIComponent(PRE_REGISTER_QR_FILE)}`;
    }
    const match = fs
      .readdirSync(publicDir)
      .find((f) => /qr/i.test(f) && /\.(png|jpe?g|webp|svg)$/i.test(f));
    return match ? `/${encodeURIComponent(match)}` : null;
  } catch {
    return null;
  }
}
