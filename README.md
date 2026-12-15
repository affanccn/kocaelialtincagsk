# Kocaeli Altınçağ Spor Kulübü — Web Sitesi

Kocaeli (Gebze) merkezli **Kocaeli Altınçağ Eğitim Spor Kulübü** için Next.js 14 (`output: "export"`), TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger ve HTML5 Canvas top fiziği ile geliştirilmiş resmî kulüp web sitesi.

Tamamen **ücretsiz Firebase Spark planında (Blaze / kredi kartı olmadan)** çalışacak şekilde tasarlanmıştır:
- **Firebase Hosting (Spark):** Statik site + `kocaelialtincagsk.com` özel alan adı + ücretsiz SSL.
- **Cloud Firestore + Authentication (Spark):** `/panel` üzerinden tüm site ayarları, haberler ve galeri fotoğrafları canlı olarak düzenlenir.
- **GitHub Actions (Ücretsiz):** Her sabah `07:00` TR (`0 4 * * *` UTC) KASKF'den canlı puan durumu ve fikstür çekilip (`scripts/fetch-kaskf.mjs` → `public/data/kaskf.json`) site otomatik olarak Firebase Hosting'e yayınlanır. Tarayıcı tarafında ise saat/hafta sonu geçişleri anlık ilerler.

---

## Kurulum & Yerel Çalıştırma

```bash
npm install
npm run fetch:kaskf   # KASKF'den güncel fikstür ve puan durumunu çeker
npm run dev
```

Üretim derlemesi (`out/` klasörü):
```bash
npm run build
```

---

## Firebase Spark (`altincagsk`) & GoDaddy (`kocaelialtincagsk.com`) Kurulumu

### 1. Firebase Console (`altincagsk`) — Blaze / Kart Gerekmez
1. **Firestore Database:** Sol menü → **Build → Firestore Database → Create database** (Standard / Spark ücretsiz).
2. **Firestore Kuralları (`firestore.rules`):** Firestore **Rules** sekmesine proje kökündeki `firestore.rules` içeriğini yapıştırıp **Publish** deyin (`read: if true`, `write: if request.auth != null`).
3. **Authentication:** **Build → Authentication → Get started → Email/Password** yöntemini açın ve **Users → Add user** ile kulüp yöneticisi e-posta/şifresini oluşturun (`/panel` girişinde kullanılır).
4. **Web App Config:** **Project Settings → Your apps → Web app (`</>`)** oluşturup `apiKey`, `authDomain`, `appId` değerlerini alın.

### 2. GitHub Actions Otomatik Yayın Ayarları
GitHub deposunda **Settings → Secrets and variables → Actions** altında şu secret'ları tanımlayın:
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` (ör. `altincagsk.firebaseapp.com`)
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `FIREBASE_SERVICE_ACCOUNT_ALTINCAGSK`: Firebase Console → **Project Settings → Service accounts → Generate new private key** JSON dosyasının tamamı.

### 3. GoDaddy (`kocaelialtincagsk.com`) Alan Adını Bağlama
1. Firebase Console → **Build → Hosting → Add custom domain** ile `kocaelialtincagsk.com` ve `www.kocaelialtincagsk.com` ekleyin.
2. GoDaddy ekranında **"Herhangi bir web sitesine bağlanın"** / **DNS Yönetimi** kısmından eski park/A kayıtlarını silip Firebase'in verdiği `TXT` doğrulama kaydını ve `A` (ve `www` için `CNAME`) kayıtlarını ekleyin.
3. DNS yayılımı tamamlanınca SSL sertifikası otomatik aktif olur.
