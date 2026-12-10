/**
 * Kullanıcının kurduğu kadroyu yüksek çözünürlüklü (1080×1520) PNG posteri
 * olarak HTML5 Canvas üzerinde çizer ve cihaza indirir.
 */

export type FormationKey = "4-4-2" | "4-3-3" | "4-2-3-1" | "3-5-2" | "4-1-4-1" | "3-4-3";

export type FormationSlot = {
  role: string;
  x: number; // % (0-100)
  y: number; // % (0-100)
  defaultNumber: number;
};

export const FORMATIONS: Record<FormationKey, FormationSlot[]> = {
  "4-4-2": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "SĞB", x: 84, y: 71, defaultNumber: 2 },
    { role: "STP", x: 62, y: 74, defaultNumber: 4 },
    { role: "STP", x: 38, y: 74, defaultNumber: 5 },
    { role: "SLB", x: 16, y: 71, defaultNumber: 3 },
    { role: "SĞK", x: 84, y: 45, defaultNumber: 7 },
    { role: "MO", x: 62, y: 50, defaultNumber: 8 },
    { role: "MO", x: 38, y: 50, defaultNumber: 6 },
    { role: "SLK", x: 16, y: 45, defaultNumber: 11 },
    { role: "FV", x: 62, y: 21, defaultNumber: 9 },
    { role: "FV", x: 38, y: 21, defaultNumber: 10 },
  ],
  "4-3-3": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "SĞB", x: 84, y: 71, defaultNumber: 2 },
    { role: "STP", x: 62, y: 74, defaultNumber: 4 },
    { role: "STP", x: 38, y: 74, defaultNumber: 5 },
    { role: "SLB", x: 16, y: 71, defaultNumber: 3 },
    { role: "MO", x: 70, y: 48, defaultNumber: 8 },
    { role: "MDO", x: 50, y: 55, defaultNumber: 6 },
    { role: "MO", x: 30, y: 48, defaultNumber: 10 },
    { role: "SĞK", x: 80, y: 25, defaultNumber: 7 },
    { role: "FV", x: 50, y: 18, defaultNumber: 9 },
    { role: "SLK", x: 20, y: 25, defaultNumber: 11 },
  ],
  "4-2-3-1": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "SĞB", x: 84, y: 72, defaultNumber: 2 },
    { role: "STP", x: 62, y: 75, defaultNumber: 4 },
    { role: "STP", x: 38, y: 75, defaultNumber: 5 },
    { role: "SLB", x: 16, y: 72, defaultNumber: 3 },
    { role: "MDO", x: 63, y: 56, defaultNumber: 8 },
    { role: "MDO", x: 37, y: 56, defaultNumber: 6 },
    { role: "SĞK", x: 80, y: 36, defaultNumber: 7 },
    { role: "OOS", x: 50, y: 38, defaultNumber: 10 },
    { role: "SLK", x: 20, y: 36, defaultNumber: 11 },
    { role: "FV", x: 50, y: 17, defaultNumber: 9 },
  ],
  "3-5-2": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "STP", x: 74, y: 72, defaultNumber: 4 },
    { role: "STP", x: 50, y: 75, defaultNumber: 5 },
    { role: "STP", x: 26, y: 72, defaultNumber: 3 },
    { role: "SĞK", x: 86, y: 46, defaultNumber: 2 },
    { role: "MO", x: 67, y: 49, defaultNumber: 8 },
    { role: "MDO", x: 50, y: 56, defaultNumber: 6 },
    { role: "MO", x: 33, y: 49, defaultNumber: 10 },
    { role: "SLK", x: 14, y: 46, defaultNumber: 11 },
    { role: "FV", x: 62, y: 21, defaultNumber: 9 },
    { role: "FV", x: 38, y: 21, defaultNumber: 7 },
  ],
  "4-1-4-1": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "SĞB", x: 84, y: 72, defaultNumber: 2 },
    { role: "STP", x: 62, y: 75, defaultNumber: 4 },
    { role: "STP", x: 38, y: 75, defaultNumber: 5 },
    { role: "SLB", x: 16, y: 72, defaultNumber: 3 },
    { role: "MDO", x: 50, y: 58, defaultNumber: 6 },
    { role: "SĞK", x: 84, y: 39, defaultNumber: 7 },
    { role: "MO", x: 62, y: 42, defaultNumber: 8 },
    { role: "MO", x: 38, y: 42, defaultNumber: 10 },
    { role: "SLK", x: 16, y: 39, defaultNumber: 11 },
    { role: "FV", x: 50, y: 18, defaultNumber: 9 },
  ],
  "3-4-3": [
    { role: "KL", x: 50, y: 89, defaultNumber: 1 },
    { role: "STP", x: 74, y: 72, defaultNumber: 4 },
    { role: "STP", x: 50, y: 75, defaultNumber: 5 },
    { role: "STP", x: 26, y: 72, defaultNumber: 3 },
    { role: "SĞK", x: 84, y: 48, defaultNumber: 2 },
    { role: "MO", x: 62, y: 51, defaultNumber: 8 },
    { role: "MO", x: 38, y: 51, defaultNumber: 6 },
    { role: "SLK", x: 16, y: 48, defaultNumber: 11 },
    { role: "SĞK", x: 78, y: 23, defaultNumber: 7 },
    { role: "FV", x: 50, y: 18, defaultNumber: 9 },
    { role: "SLK", x: 22, y: 23, defaultNumber: 10 },
  ],
};

export type LineupPlayer = {
  id: string;
  name: string;
  number: string;
  role: string;
};

export type SubPlayer = {
  id: string;
  name: string;
  number: string;
};

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function exportLineupPng(opts: {
  title: string;
  formation: FormationKey;
  starters: LineupPlayer[];
  subs: SubPlayer[];
}) {
  const W = 1080;
  const H = 1520;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D desteklenmiyor");

  // 1. Arka plan gradyanı
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#050F09");
  bg.addColorStop(0.5, "#0B2C16");
  bg.addColorStop(1, "#050F09");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Stadyum üst ışığı
  const glow = ctx.createRadialGradient(W / 2, 0, 20, W / 2, 0, 720);
  glow.addColorStop(0, "rgba(255, 218, 106, 0.22)");
  glow.addColorStop(1, "rgba(255, 218, 106, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Üst başlık barı
  const logo = await loadImage("/logo.png");
  if (logo) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(106, 98, 48, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logo, 58, 50, 96, 96);
    ctx.restore();
    ctx.strokeStyle = "#DBA348";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(106, 98, 49, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#DBA348";
  ctx.font = "700 20px 'Barlow Condensed', 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("KOCAELİ ALTINÇAĞ SPOR KULÜBÜ", 176, 82);

  ctx.fillStyle = "#F0F4EC";
  ctx.font = "900 46px 'Anton', Impact, sans-serif";
  const cleanTitle = (opts.title.trim() || "ALTINÇAĞ SK · İLK 11").toUpperCase();
  ctx.fillText(cleanTitle.slice(0, 26), 176, 134);

  // Formasyon rozeti (sağ üst)
  roundRect(ctx, W - 216, 68, 158, 60, 30);
  ctx.fillStyle = "#DBA348";
  ctx.fill();
  ctx.fillStyle = "#050F09";
  ctx.font = "900 32px 'Anton', Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(opts.formation, W - 137, 110);

  // 3. Futbol Sahası Kutusu
  const px = 58;
  const py = 180;
  const pw = W - 116;
  const ph = 1010;

  ctx.save();
  roundRect(ctx, px, py, pw, ph, 28);
  ctx.clip();

  // Çim şeritleri
  const stripeCount = 10;
  const sh = ph / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#0D3A1C" : "#114623";
    ctx.fillRect(px, py + i * sh, pw, sh + 1);
  }

  // Saha çizgileri
  const m = 28;
  const ix = px + m;
  const iy = py + m;
  const iw = pw - m * 2;
  const ih = ph - m * 2;
  ctx.strokeStyle = "rgba(240, 244, 236, 0.38)";
  ctx.lineWidth = 3;
  ctx.strokeRect(ix, iy, iw, ih);
  // Orta çizgi
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih / 2);
  ctx.lineTo(ix + iw, iy + ih / 2);
  ctx.stroke();
  // Santra yuvarlağı
  ctx.beginPath();
  ctx.arc(ix + iw / 2, iy + ih / 2, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(240, 244, 236, 0.5)";
  ctx.beginPath();
  ctx.arc(ix + iw / 2, iy + ih / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  // Üst & alt ceza sahaları
  ctx.strokeRect(ix + iw * 0.22, iy, iw * 0.56, ih * 0.16);
  ctx.strokeRect(ix + iw * 0.36, iy, iw * 0.28, ih * 0.06);
  ctx.strokeRect(ix + iw * 0.22, iy + ih * 0.84, iw * 0.56, ih * 0.16);
  ctx.strokeRect(ix + iw * 0.36, iy + ih * 0.94, iw * 0.28, ih * 0.06);
  ctx.restore();

  // Saha dış çerçeve
  roundRect(ctx, px, py, pw, ph, 28);
  ctx.strokeStyle = "rgba(219, 163, 72, 0.45)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Oyuncuları yerleştir
  const slots = FORMATIONS[opts.formation];
  opts.starters.slice(0, 11).forEach((p, idx) => {
    const slot = slots[idx] ?? { x: 50, y: 50, role: p.role };
    const cx = px + (slot.x / 100) * pw;
    const cy = py + (slot.y / 100) * ph;
    const isGk = idx === 0;

    // Gölge
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, 32, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Daire
    ctx.beginPath();
    ctx.arc(cx, cy, 36, 0, Math.PI * 2);
    ctx.fillStyle = isGk ? "#DBA348" : "#06160C";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = isGk ? "#F0F4EC" : "#FFDA6A";
    ctx.stroke();

    // Forma numarası
    ctx.fillStyle = isGk ? "#050F09" : "#FFDA6A";
    ctx.font = "900 34px 'Anton', Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(p.number.trim() || String(idx + 1), cx, cy + 2);

    // İsim kutusu
    const displayName = (p.name.trim() || p.role || `Oyuncu ${idx + 1}`).slice(0, 15);
    ctx.font = "700 21px 'Barlow Condensed', 'Segoe UI', sans-serif";
    const tw = Math.max(84, ctx.measureText(displayName).width + 26);
    roundRect(ctx, cx - tw / 2, cy + 44, tw, 34, 10);
    ctx.fillStyle = "rgba(5, 15, 9, 0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(219, 163, 72, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#F0F4EC";
    ctx.textBaseline = "middle";
    ctx.fillText(displayName, cx, cy + 62);
  });

  // 5. Yedekler bölümü
  const sy = py + ph + 32;
  const shBox = 216;
  roundRect(ctx, px, sy, pw, shBox, 22);
  ctx.fillStyle = "rgba(6, 22, 12, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(240, 244, 236, 0.14)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#DBA348";
  ctx.font = "700 22px 'Barlow Condensed', 'Segoe UI', sans-serif";
  ctx.fillText("YEDEKLER", px + 28, sy + 42);

  const filledSubs = opts.subs.filter((s) => s.name.trim() || s.number.trim());
  if (filledSubs.length === 0) {
    ctx.fillStyle = "rgba(240, 244, 236, 0.45)";
    ctx.font = "500 22px 'Inter', 'Segoe UI', sans-serif";
    ctx.fillText("Yedek oyuncu eklenmedi", px + 28, sy + 95);
  } else {
    const cols = 3;
    const colW = (pw - 56) / cols;
    filledSubs.slice(0, 9).forEach((sub, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = px + 28 + col * colW;
      const by = sy + 64 + row * 46;

      roundRect(ctx, bx, by, colW - 14, 36, 10);
      ctx.fillStyle = "rgba(240, 244, 236, 0.06)";
      ctx.fill();

      ctx.fillStyle = "#FFDA6A";
      ctx.font = "800 22px 'Anton', Impact, sans-serif";
      ctx.fillText(`#${sub.number.trim() || "-"}`, bx + 12, by + 26);

      ctx.fillStyle = "#F0F4EC";
      ctx.font = "600 21px 'Inter', 'Segoe UI', sans-serif";
      ctx.fillText((sub.name.trim() || "Yedek").slice(0, 16), bx + 64, by + 25);
    });
  }

  // 6. Alt marka satırı
  ctx.fillStyle = "rgba(240, 244, 236, 0.5)";
  ctx.font = "600 20px 'Barlow Condensed', 'Segoe UI', sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("kocaelialtincagsk.com", px, H - 30);
  ctx.textAlign = "right";
  ctx.fillStyle = "#DBA348";
  ctx.fillText("@altincagsporkulubu", W - px, H - 30);

  // PNG indir
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png", 1));
  if (!blob) throw new Error("PNG oluşturulamadı");

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `altincag-kadro-${opts.formation}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
