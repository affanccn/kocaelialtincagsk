# Kocaeli Altınçağ Spor Kulübü — Web Sitesi

Kocaeli (Gebze) merkezli **Kocaeli Altınçağ Eğitim Spor Kulübü** için Next.js 14 (App Router), TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger ve HTML5 Canvas top fiziği ile geliştirilmiş resmî kulüp web sitesi.

## Özellikler
- **Etkileşimli Hero Sahası:** Yerçekimi, sönümlü sekme, duvar/direk çarpışması, harf tepkisi, sağ/sol kaleler, dalgalanan ağ, "GOL!" kutlaması, konfeti ve gol sayacı (`lib/physics/PitchEngine.ts` + `components/hero/usePitchEngine.ts`).
- **Scroll ile Saha Dönüşümü:** Aşağı kaydırdıkça saha çizgilerini çizen GSAP ScrollTrigger arka planı (`components/pitch/ScrollPitch.tsx`).
- **Etkileşimli Kadro Kurucu (PNG İndir):** Ziyaretçiler formasyon seçip (4-4-2, 4-3-3, 4-2-3-1, 3-5-2, 4-1-4-1, 3-4-3) ilk 11 ve yedek oyuncuların isim/numaralarını yazabilir ve kadroyu 1080×1520 PNG posteri olarak cihazlarına indirebilir (`sections/TacticalBoard.tsx` + `lib/lineup-export.ts`).
- **Mobil & Masaüstü Yönetim Paneli (`/panel`):** Şifreyle giriş yapıp site metinlerini, iletişim bilgilerini, antrenman saatlerini, formaları, sponsorları, haberleri ve fotoğraf galerisini düzenleme paneli. Yerelde disk üzerine, canlıda **Firebase Storage** üzerine kalıcı olarak kaydeder.
- **KASKF Canlı Puan Durumu & Fikstür:** KASKF'den haftalık program Excel'i ve puan durumu otomatik çekilir (`lib/kaskf.ts`, `lib/kaskf-standings.ts`, `lib/matches-store.ts`).
- **Ön Kayıt Entegrasyonu:** Spor Akademik formuna yönlendiren tek merkezli `<PreRegisterButton />`, mobilde sabit buton, `/on-kayit` sayfasında 4 adımlı akış ve QR kod alanı.

---

## İçerik Nasıl Değiştirilir?

Sitedeki varsayılan metinler ve veriler tek bir dosyada toplanmıştır (`content/site.ts`), ayrıca canlı sitede `/panel` üzerinden anında güncellenebilir.

### Görselleri Ekleme
- **Logo:** `public/logo.png` (`app/icon.png` ve `app/apple-icon.png` ile uyumlu).
- **Ön Kayıt QR Kodu:** `public/kayit-formu-qr.png` (adında `qr` geçen görsel otomatik algılanır — bkz. `lib/qr.ts`).
- **Haber & Forma Görselleri:** `public/haber/` ve `public/` altında yer alır; yenileri `/panel` üzerinden yüklenebilir.

---

## Ön Kayıt Linki ve Analitik
- **Link sabiti:** `content/site.ts` → `PRE_REGISTER_URL` (`https://kocaelialtincagsk.sporakademik.com/OnKayit`)
- **Bileşen:** `components/ui/PreRegisterButton.tsx` (tüm ön kayıt butonları bu bileşeni kullanır; yeni sekmede açılır).
- **Analitik:** `lib/analytics.ts` → `trackPreRegister(source)` (GA4 / Google Tag Manager olaylarını besler).

---

## Ortam Değişkenleri

| Değişken | Açıklama | Varsayılan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sitenin kanonik URL'si (`metadataBase`, `sitemap.xml`, `robots.txt`, Open Graph) | `https://kocaelialtincagsk.com` |
| `ADMIN_PASSWORD` | `/panel` giriş şifresi (güvenlik için canlı ortamda değiştirin) | `altincag2026` |
| `FIREBASE_STORAGE_BUCKET` | Özel Storage bucket adı (Firebase App Hosting üzerinde otomatik algılanır) | `<project>.firebasestorage.app` |
| `CRON_SECRET` | `/api/cron/refresh-matches` için isteğe bağlı Bearer koruma anahtarı | *(isteğe bağlı)* |

---

## Firebase App Hosting (`altincagsk`) ile Yayınlama

Proje kökünde `.firebaserc` (`default: "altincagsk"`) ve `apphosting.yaml` hazır bulunur.

1. **Blaze Planı & Storage:** Firebase Console → `altincagsk` projesinde **Build → Storage → Get started** adımıyla Firebase Storage'ı etkinleştirin (Blaze planında cömert ücretsiz kullanım kotası vardır).
2. **App Hosting Backend Oluşturma:** Firebase Console → **Build → App Hosting → Get started** ile GitHub (`affanccn/kocaelialtincagsk`, `main` dalı) deposunu bağlayın.
3. **Ortam Değişkeni / Gizli Anahtar:** Cloud Secret Manager / App Hosting ayarlarında `ADMIN_PASSWORD` belirleyin (`NEXT_PUBLIC_SITE_URL` değeri `apphosting.yaml` içinde tanımlıdır).
4. **GoDaddy (`kocaelialtincagsk.com`) Alan Adını Bağlama:**
   - Firebase Console → App Hosting → Backend → **Settings → Custom domains → Add custom domain** ile `kocaelialtincagsk.com` (ve `www.kocaelialtincagsk.com`) ekleyin.
   - GoDaddy başlangıç ekranında **"Herhangi bir web sitesine bağlanın"** / **DNS Yönetimi**'ne girin.
   - Firebase'in verdiği `TXT` doğrulama kaydını ve `A` (ve `www` için `CNAME`) kayıtlarını GoDaddy DNS tablosuna ekleyip önceki park/eski A kayıtlarını silin.
5. **Günlük Otomatik Maç Yenileme (İsteğe Bağlı Cloud Scheduler):**
   - Google Cloud Console → **Cloud Scheduler** üzerinden günde 1 kez (`0 7 * * *`, `Europe/Istanbul`) `GET https://kocaelialtincagsk.com/api/cron/refresh-matches` hedefini çağıracak bir görev tanımlayabilirsiniz (`CRON_SECRET` kullanıyorsanız `Authorization: Bearer <secret>` başlığı ekleyin).
