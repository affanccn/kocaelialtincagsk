# Kocaeli Altınçağ Spor Kulübü — Web Sitesi

Kocaeli (Gebze) merkezli **Kocaeli Altınçağ Eğitim Spor Kulübü** için Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger ve HTML5 Canvas top fiziği ile geliştirilmiş resmî kulüp web sitesi.

## Özellikler
- **Etkileşimli Hero Sahası:** Yerçekimi, sönümlü sekme, duvar/direk çarpışması, harf tepkisi, sağ/sol kaleler, dalgalanan ağ, "GOL!" kutlaması, konfeti ve gol sayacı (`lib/physics/PitchEngine.ts` + `components/hero/usePitchEngine.ts`).
- **Scroll ile Saha Dönüşümü:** Aşağı kaydırdıkça saha çizgilerini çizen GSAP ScrollTrigger arka planı (`components/pitch/ScrollPitch.tsx`).
- **Etkileşimli Kadro Kurucu (PNG İndir):** Ziyaretçiler formasyon seçip (4-4-2, 4-3-3, 4-2-3-1, 3-5-2, 4-1-4-1, 3-4-3) ilk 11 ve yedek oyuncuların isim/numaralarını yazabilir ve kadroyu 1080×1520 PNG posteri olarak cihazlarına indirebilir (`sections/TacticalBoard.tsx` + `lib/lineup-export.ts`).
- **Mobil Galeri Paneli (`/panel`):** Telefondan şifreyle girip Instagram veya telefon galerisinden birden fazla fotoğraf yükleme/silme paneli (`app/panel/page.tsx`, `app/api/gallery/route.ts`). Yerelde disk üzerine, Vercel'de **Vercel Blob** üzerine kalıcı olarak kaydeder.
- **Ön Kayıt Entegrasyonu:** Spor Akademik formuna yönlendiren tek merkezli `<PreRegisterButton />`, mobilde sabit buton, `/on-kayit` sayfasında 4 adımlı akış ve QR kod alanı.
- **Erişilebilirlik & Performans:** `prefers-reduced-motion` tam desteği, görünmeyince duran `requestAnimationFrame` döngüsü, mobilde düşük güç modu, `next/image` optimizasyonu.

---

## Kurulum ve Çalıştırma

```bash
npm install
cp .env.example .env.local
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

Üretim derlemesi:
```bash
npm run build
npm start
```

---

## İçerik Nasıl Değiştirilir?

Sitedeki tüm metinler, kadro, fikstür, haberler, galeri ve iletişim bilgileri **tek bir dosyada** toplanmıştır:

- `content/site.ts`

Örnek (placeholder) veriler `placeholder: true` ile işaretlenmiştir. Gerçek verileri girdikten sonra `placeholder: true` satırını silebilir veya tüm rozetleri kapatmak için `SHOW_PLACEHOLDER_BADGES = false` yapabilirsiniz.

### Görselleri Ekleme
- **Logo:** `public/logo.png` (daha yüksek çözünürlüklü bir logo gelirse aynı dosya adıyla değiştirin; `app/icon.png` ve `app/apple-icon.png` dosyalarını da güncelleyin).
- **Ön Kayıt QR Kodu:** QR görselini `public/kayit-formu-qr.png` olarak ekleyin (ya da `public/` içinde adında `qr` geçen herhangi bir `.png/.jpg/.webp/.svg` dosyası otomatik algılanır — bkz. `lib/qr.ts`).
- **Galeri Fotoğrafları:** Görselleri `public/galeri/` klasörüne koyup `content/site.ts` içindeki `gallery` dizisinin `src` alanına `/galeri/dosya.jpg` şeklinde yazın.
- **Haber / Oyuncu Fotoğrafları:** `public/haberler/` ve `public/kadro/` klasörlerine ekleyip ilgili kayıtların `image` / `photo` alanlarını doldurun.

---

## Ön Kayıt Linki ve Analitik
- **Link sabiti:** `content/site.ts` → `PRE_REGISTER_URL` (`https://kocaelialtincagsk.sporakademik.com/OnKayit`)
- **Bileşen:** `components/ui/PreRegisterButton.tsx` (tüm ön kayıt butonları bu bileşeni kullanır; yeni sekmede açılır).
- **Analitik:** `lib/analytics.ts` → `trackPreRegister(source)` fonksiyonuna ileride GA4, GTM, Vercel Analytics veya Meta Pixel ekleyebilirsiniz.

---

## Ortam Değişkenleri (`.env`)

| Değişken | Açıklama | Varsayılan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sitenin kanonik URL'si (`metadataBase`, `sitemap.xml`, `robots.txt`, Open Graph buradan türetilir) | `https://kocaelialtincagsk.com` |
| `ADMIN_PASSWORD` | Telefondan galeriye fotoğraf eklenen `/panel` sayfasının giriş şifresi | `altincag2026` |
| `BLOB_READ_WRITE_TOKEN` | Vercel'de **Storage → Blob** oluşturunca otomatik eklenir (telefondan yüklenen fotoğrafların kalıcı olması için) | *(yerelde gerekmez)* |

Domain alınana kadar Vercel'de `NEXT_PUBLIC_SITE_URL=https://kocaelialtincagsk.vercel.app` olarak ayarlayabilir, domain alındıktan sonra `https://kocaelialtincagsk.com` yapabilirsiniz.

---

## GitHub'a Yükleme

1. GitHub'da **`kocaelialtincagsk`** adında boş bir repository oluşturun (README veya `.gitignore` eklemeyin).
2. Aşağıdaki komutları çalıştırın (`<KULLANICI_ADINIZ>` kısmını kendi GitHub kullanıcı adınızla değiştirin):

```bash
git remote add origin https://github.com/<KULLANICI_ADINIZ>/kocaelialtincagsk.git
git push -u origin main
```

---

## Vercel'e Deploy Etme

1. [vercel.com](https://vercel.com) hesabınıza GitHub ile giriş yapın.
2. **Add New → Project** bölümünden `kocaelialtincagsk` reposunu seçip **Import** edin.
3. Framework olarak **Next.js** otomatik seçilecektir.
4. **Environment Variables** kısmına `NEXT_PUBLIC_SITE_URL` değişkenini ekleyin (domain bağlanana kadar Vercel'in verdiği `https://<proje>.vercel.app` adresini yazabilirsiniz).
5. **Deploy** butonuna tıklayın.

---

## Özel Alan Adı (`kocaelialtincagsk.com`) Bağlama

Domain satın alındıktan sonra:

1. **Vercel Paneli:** Proje → **Settings → Domains** → `kocaelialtincagsk.com` ve `www.kocaelialtincagsk.com` adreslerini ekleyin (`www` → ana domaine yönlendirme önerilir).
2. **DNS Kayıtları (Domain sağlayıcınızda):**
   - Kök alan adı (`@`): **A Record** → `76.76.21.21`
   - `www` alt alan adı: **CNAME Record** → `cname.vercel-dns.com`
3. **Ortam Değişkeni:** Vercel → **Settings → Environment Variables** altında `NEXT_PUBLIC_SITE_URL` değerini `https://kocaelialtincagsk.com` olarak güncelleyip projeyi yeniden deploy edin.
4. SSL sertifikası Vercel tarafından otomatik oluşturulur.
