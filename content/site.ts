/**
 * ============================================================================
 *  ALTINÇAĞ SPOR KULÜBÜ: TÜM SİTE İÇERİĞİ
 * ============================================================================
 *  Sitedeki bütün metin ve statik veriler bu dosyadan gelir.
 *  - Tahmini / geçici veriler aşağıda `ESTIMATED` bölümünde tek yerde toplandı.
 * ============================================================================
 */

/* -------------------------------------------------------------------------- */
/*  ÖN KAYIT: tek kaynak                                                      */
/* -------------------------------------------------------------------------- */

/** Spor Akademik ön kayıt formu. Sitedeki tüm "Ön Kayıt" butonları bunu kullanır. */
export const PRE_REGISTER_URL = "https://kocaelialtincagsk.sporakademik.com/OnKayit";

/**
 * Ön kayıt QR kodu görseli `public/` klasöründe aranır.
 * Varsayılan dosya adı aşağıdadır; bulunamazsa adında "qr" geçen ilk görsel
 * (png/jpg/jpeg/webp/svg) otomatik kullanılır. Bkz. lib/qr.ts
 */
export const PRE_REGISTER_QR_FILE = "kayit-formu-qr.png";

export const SHOW_PLACEHOLDER_BADGES = false;

/* -------------------------------------------------------------------------- */
/*  KULÜP                                                                     */
/* -------------------------------------------------------------------------- */

export const club = {
  /** Kısa / marka adı */
  name: "Kocaeli Altınçağ Spor Kulübü",
  shortName: "Altınçağ SK",
  /** TFF'deki resmî tescilli ad */
  officialName: "Kocaeli Altınçağ Eğitim Spor Kulübü",
  tffClubCode: "012740",
  tffUrl: "https://www.tff.org/Default.aspx?pageId=28&kulupId=977",
  city: "Kocaeli",
  district: "Gebze",
  foundedYear: null as number | null,
  president: "Şamil Ayyıldız",
  slogan: "Altın Çağ Sahada Başlar",
  tagline: "5 yaştan A takıma Gebze'nin futbol kulübü.",
  description:
    "Kocaeli Altınçağ Spor Kulübü; Gebze merkezli, TFF'ye kayıtlı bir futbol kulübüdür. 5–14 yaş futbol akademisinin yanı sıra U15, U17, U19 ve A Takım kategorilerinde 5 yaştan A takıma futbol eğitimi ve resmî lig mücadelesi sunar.",
  colors: {
    primary: "#0D351A",
    secondary: "#DBA348",
    note: "Logodan çıkarılmıştır: zümrüt yeşil ve altın",
  },
  contact: {
    /** Ana tesis / antrenman adresi */
    facilityName: "Pelitli Stadyumu, Millet Bahçesi Metin Oktay Tesisleri",
    address: "Pelitli Stadyumu, Millet Bahçesi Metin Oktay Tesisleri",
    /** Resmî TFF kulüp adresi (ikinci satır) */
    officialAddress: "Güzeller Mah. Şht. Mevlüt Duru Cad. Amatör Spor Evi, Gebze / Kocaeli",
    addressLocality: "Gebze",
    addressRegion: "Kocaeli",
    postalCode: "41400",
    country: "TR",
    phones: [
      { label: "Kulüp & Kayıt Hattı", display: "0542 410 69 69", tel: "+905424106969" },
    ],
    email: "kocaelialtincagspor@hotmail.com",
    /** Harita araması (Google Maps embed, API anahtarı gerektirmez) */
    mapQuery: "Pelitli Stadı Gebze Kocaeli",
  },
  social: {
    instagram: {
      handle: "altincagsporkulubu",
      url: "https://www.instagram.com/altincagsporkulubu/",
    },
    facebook: "",
    youtube: "",
    x: "",
    /** TikTok profil linki (boşsa sitede gizlenir). Örn. https://www.tiktok.com/@kullaniciadi */
    tiktok: "",
    whatsapp: "https://wa.me/905424106969",
  },
};

/* -------------------------------------------------------------------------- */
/*  NAVİGASYON                                                                */
/* -------------------------------------------------------------------------- */

export const navigation = [
  { href: "/kulup", label: "Kulüp" },
  { href: "/takimlar", label: "Takımlar" },
  { href: "/maclar", label: "Maçlar" },
  { href: "/haberler", label: "Haberler" },
  { href: "/galeri", label: "Galeri" },
  { href: "/iletisim", label: "İletişim" },
] as const;

/* -------------------------------------------------------------------------- */
/*  ANA SAYFA METİNLERİ                                                       */
/* -------------------------------------------------------------------------- */

export const hero = {
  eyebrow: "Gebze · Kocaeli · TFF Kulüp Kodu 012740",
  titleTop: "ALTINÇAĞ",
  titleBottom: "SAHADA",
  lead: "5 yaştan A takıma Gebze'nin futbol kulübü. Topa vur, golü at; sonra gerçek sahaya gel.",
  hint: "Topa tıkla ya da dokun, vur!",
};

export const marqueeItems = [
  "Altın Çağ Sahada Başlar",
  "5 Yaştan A Takıma Futbol",
  "5–14 Yaş Futbol Akademisi",
  "TFF Resmî Lig Maçları",
  "Pelitli Stadyumu · Gebze",
  "Ön Kayıtlar Açık",
];

/* -------------------------------------------------------------------------- */
/*  ESTIMATED — KULÜPTEN GERÇEK VERİ GELENE KADAR GEÇİCİ TAHMİNİ VERİLER      */
/* -------------------------------------------------------------------------- */

export type Stat = {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  sublabel?: string;
  placeholder?: boolean;
};

/** ESTIMATED: Lisanslı oyuncu (120+) ve sezonluk maç (18+) tahmini değerlerdir. */
export const stats: Stat[] = [
  { label: "Lisanslı oyuncu", value: 120, suffix: "+" }, // ESTIMATED
  { label: "Aktif takım / yaş grubu", value: 8 },
  { label: "Sezonluk maç", value: 18, suffix: "+", sublabel: "Takım başına" }, // ESTIMATED
  { label: "Akademi yaş aralığı", value: 14, prefix: "5–" },
];

export type TrainingSlot = {
  group: string;
  days: string;
  time: string;
  coach: string;
};

/** ESTIMATED: Antrenman gün ve saatleri kulüpten kesin program gelene kadar tahminidir. */
export const trainingSchedule: TrainingSlot[] = [
  { group: "5–10 Yaş Akademi", days: "Salı, Perşembe", time: "17:00–18:30", coach: "Akademi Teknik Ekibi" }, // ESTIMATED
  { group: "U11 / U12 / U13", days: "Pazartesi, Çarşamba, Perşembe", time: "17:30–19:00", coach: "Alihan Uysal & Arda Yıldırım" }, // ESTIMATED
  { group: "U14 / U15", days: "Pazartesi, Salı, Perşembe", time: "18:00–19:30", coach: "Yakup Aydın" }, // ESTIMATED
  { group: "U17 / U19", days: "Salı, Çarşamba, Perşembe", time: "19:00–20:30", coach: "Yakup Aydın" }, // ESTIMATED
  { group: "A Takım", days: "Salı, Perşembe", time: "20:00–21:30", coach: "Şamil Ayyıldız" }, // ESTIMATED
];

export const trainingScheduleNote =
  "Antrenman saatleri sezon içinde değişebilir; güncel program için 0542 410 69 69 numarasını arayın.";

/* -------------------------------------------------------------------------- */
/*  DEĞERLER & KULÜP SAYFASI                                                  */
/* -------------------------------------------------------------------------- */

export const values = [
  {
    title: "Disiplin",
    text: "Antrenmana zamanında gelmek, takım arkadaşına saygı. Saha dışındaki karakter sahaya yansır.",
  },
  {
    title: "Gelişim",
    text: "Her sporcunun kendi temposunda gelişmesi. Sonuçtan önce teknik, oyun zekâsı ve özgüven.",
  },
  {
    title: "Aidiyet",
    text: "Yeşil-altın formayı giyen herkes bir aile. Gebze'nin çocukları Gebze'nin kulübünde.",
  },
  {
    title: "Fair Play",
    text: "Kazanırken de kaybederken de centilmenlik. Rakibe, hakeme ve taraftara saygı.",
  },
];

export const story = {
  title: "Gebze'den Yükselen Altın Çağ",
  paragraphs: [
    "Kocaeli Altınçağ Eğitim Spor Kulübü, Gebze'de futbolu bir eğitim aracı olarak gören bir kulüp. Adındaki 'Eğitim' kelimesi tesadüf değil: Biz önce iyi insan, sonra iyi futbolcu yetiştirmeye inanıyoruz.",
    "5–14 yaş futbol akademimizde çocuklar yaş gruplarına göre temel futbol eğitimi alıyor; ardından U15, U17, U19 ve A Takım kategorileriyle TFF resmî liglerinde sahaya çıkıyor.",
    "Çalışmalarımızı Pelitli Stadyumu, Millet Bahçesi Metin Oktay Tesisleri'nde sürdürüyor; 5 yaştan A takıma kadar Gebze futboluna sporcu kazandırmaya devam ediyoruz.",
  ],
};

/** Kulüp sayfasında yalnızca doğrulanmış gerçek bilgiler gösterilir. */
export const clubFacts = [
  {
    label: "TFF Tescil",
    title: "Kulüp Kodu 012740",
    text: "Türkiye Futbol Federasyonu (TFF) ve Kocaeli Amatör Spor Kulüpleri Federasyonu (KASKF) bünyesinde faal kulüp.",
  },
  {
    label: "Tesis",
    title: "Gebze · Pelitli Stadyumu",
    text: "Antrenmanlarımız Millet Bahçesi Metin Oktay Tesisleri'nde (Pelitli Stadyumu, Gebze / Kocaeli) gerçekleştiriliyor.",
  },
  {
    label: "8 Aktif Kategori",
    title: "5 Yaştan A Takıma",
    text: "5–10 Yaş Akademi, U11/U12, U13, U14, U15, U17, U19 ve A Takım olmak üzere 8 aktif kategoride çalışmalar sürüyor.",
  },
  {
    label: "Dijital Kayıt",
    title: "Online Ön Kayıt",
    text: "Spor Akademik altyapısı ile veliler ve sporcular telefonlarından saniyeler içinde ön kayıt oluşturabiliyor.",
  },
];

export type Person = { name: string; role: string; note?: string; photo?: string; placeholder?: boolean };

/** Yönetim: Yalnızca Kulüp Başkanı (kesin bilgi). */
export const presidentInfo: Person = {
  name: "Şamil Ayyıldız",
  role: "Kulüp Başkanı & Teknik Sorumlu",
  note: "Kulüp Başkanlığı ve A Takım Teknik Sorumluluğu görevlerini yürütmektedir.",
};

/* -------------------------------------------------------------------------- */
/*  TAKIMLAR & TEKNİK EKİP (8 AKTİF KATEGORİ — KESİN BİLGİLER)                */
/* -------------------------------------------------------------------------- */

export const categories = [
  {
    id: "a-takim",
    label: "A Takım",
    ages: "Senyör",
    groupType: "Lig Takımı",
    coach: "Şamil Ayyıldız",
    coachRole: "Teknik Sorumlu",
    summary: "Altyapıdan yetişen ve kulübümüzü büyükler kategorisinde temsil eden A Takım kadrosu.",
  },
  {
    id: "u19",
    label: "U19",
    ages: "18–19 yaş",
    groupType: "Gençlik Gelişim",
    coach: "Yakup Aydın",
    coachRole: "Teknik Sorumlu",
    summary: "A Takım öncesi son basamak; U19 Ligi resmî müsabaka kadrosu.",
  },
  {
    id: "u17",
    label: "U17",
    ages: "16–17 yaş",
    groupType: "Gençlik Gelişim",
    coach: "Yakup Aydın",
    coachRole: "Teknik Sorumlu",
    summary: "Taktik olgunluk ve yüksek tempolu lig mücadelesine odaklanan U17 grubu.",
  },
  {
    id: "u15",
    label: "U15",
    ages: "14–15 yaş",
    groupType: "Altyapı",
    coach: "Yakup Aydın",
    coachRole: "Teknik Sorumlu",
    summary: "Büyük sahaya geçiş, mevki disiplini ve fiziksel gelişim grubu.",
  },
  {
    id: "u14",
    label: "U14",
    ages: "13–14 yaş",
    groupType: "Altyapı",
    coach: "Yakup Aydın",
    coachRole: "Teknik Sorumlu",
    summary: "U14 Ligi'nde mücadele eden, oyun kurma ve takım savunmasına odaklanan yaş grubu.",
  },
  {
    id: "u13",
    label: "U13",
    ages: "12–13 yaş",
    groupType: "Altyapı",
    coach: "Arda Yıldırım",
    coachRole: "Teknik Sorumlu",
    summary: "Teknik beceri, pas organizasyonu ve maç tecrübesi kazanılan U13 kategorisi.",
  },
  {
    id: "u12",
    label: "U11 / U12",
    ages: "10–12 yaş",
    groupType: "Altyapı",
    coach: "Alihan Uysal",
    coachRole: "Teknik Sorumlu",
    summary: "Temel oyun kuralları, takım ruhu ve resmî lig heyecanının başladığı U11 / U12 grubu.",
  },
  {
    id: "akademi",
    label: "5–10 Yaş Akademi",
    ages: "5–10 yaş",
    groupType: "Futbol Akademisi",
    coach: "Akademi Teknik Ekibi",
    coachRole: "Antrenör Ekibi",
    summary: "Futbol sevgisi, temel koordinasyon, denge ve top hakimiyetinin kazanıldığı başlangıç okulu.",
  },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export const technicalStaff: Person[] = [
  { name: "Şamil Ayyıldız", role: "Kulüp Başkanı & A Takım Teknik Sorumlusu" },
  { name: "Yakup Aydın", role: "U14 · U15 · U17 · U19 Teknik Sorumlusu" },
  { name: "Arda Yıldırım", role: "U13 Teknik Sorumlusu" },
  { name: "Alihan Uysal", role: "U11 · U12 Teknik Sorumlusu" },
  { name: "Süleyman Kundak", role: "Kaleci Antrenörü" },
  { name: "Akademi Teknik Ekibi", role: "5–10 Yaş Futbol Akademisi" },
];

/* -------------------------------------------------------------------------- */
/*  MAÇLAR (Yedek tip tanımı — canlı veriler KASKF'den otomatik çekilir)      */
/* -------------------------------------------------------------------------- */

export type Match = {
  id: string;
  date: string;
  category: string;
  competition: string;
  home: string;
  away: string;
  venue: string;
  score?: { home: number; away: number };
  placeholder?: boolean;
};

export const matches: Match[] = [];

/* -------------------------------------------------------------------------- */
/*  HABERLER & DUYURULAR (5 gerçek duyuru — skor/sonuç uydurulmaz)            */
/* -------------------------------------------------------------------------- */

export type NewsItem = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: "Duyuru" | "Akademi" | "Maç" | "Kulüp";
  excerpt: string;
  body: string[];
  image?: string;
  placeholder?: boolean;
};

export const news: NewsItem[] = [
  {
    slug: "yeni-web-sitemiz-yayinda",
    title: "Yeni Web Sitemiz Yayında",
    date: "2026-12-10",
    category: "Duyuru",
    image: "/haber/yeni-web-sitemiz-yayinda.jpg",
    excerpt:
      "Kocaeli Altınçağ Spor Kulübü'nün yeni internet sitesi yayına girdi. Fikstür, puan durumu, ön kayıt ve kulüp haberlerine artık tek adresten ulaşabilirsiniz.",
    body: [
      "Kocaeli Altınçağ Spor Kulübü'nün yenilenen resmî internet sitesi yayına girdi. Velilerimiz, sporcularımız ve tüm futbolseverler için kulübümüze dair tüm bilgileri tek bir çatı altında topladık.",
      "Yeni sitemizde KASKF ile senkronize çalışan canlı haftalık fikstür ve puan durumu tabloları, saniyeler içinde doldurulabilen online ön kayıt akışı, fotoğraf galerisi ve taraftarlarımızın kendi ilk 11'lerini oluşturup PNG olarak indirebildiği Kadro Kurucu yer alıyor.",
      "Sitemizi sürekli geliştirmeye devam edeceğiz. Görüş ve önerileriniz için iletişim sayfamızdan veya 0542 410 69 69 numaralı hattımızdan bize ulaşabilirsiniz.",
    ],
  },
  {
    slug: "hafta-sonu-maclari-ve-fikstur-bilgilendirmesi",
    title: "Hafta Sonu Maçları ve Fikstür Bilgilendirmesi",
    date: "2026-12-09",
    category: "Maç",
    image: "/haber/hafta-sonu-maclari-ve-fikstur-bilgilendirmesi.jpg",
    excerpt:
      "Altyapı ve lig takımlarımızın haftalık maç programı KASKF üzerinden otomatik olarak güncellenmektedir. Güncel saat ve stat bilgileri için Maçlar sayfasını takip edin.",
    body: [
      "Kulübümüzün liglerde mücadele eden takımlarının haftalık maç programı, Kocaeli Amatör Spor Kulüpleri Federasyonu (KASKF) haftalık program duyurularından otomatik olarak sitemize aktarılmaktadır.",
      "Hava koşulları veya federasyon planlamasına bağlı olarak maç günleri, başlama saatleri ve stat bilgileri hafta içinde güncellenebilir.",
      "En güncel maç takvimi, geri sayım ve canlı puan durumu tabloları için sitemizdeki Maçlar bölümünü düzenli olarak kontrol etmenizi öneririz.",
    ],
  },
  {
    slug: "futbol-akademisi-on-kayitlari-devam-ediyor",
    title: "5–14 Yaş Futbol Akademisi Ön Kayıtları Devam Ediyor",
    date: "2026-12-08",
    category: "Akademi",
    image: "/haber/futbol-akademisi-on-kayitlari-devam-ediyor.jpg",
    excerpt:
      "5–14 yaş arası çocuklar için futbol akademisi ön kayıtlarımız sürüyor. Online formu doldurun, kulübümüz sizinle iletişime geçsin.",
    body: [
      "Kocaeli Altınçağ Spor Kulübü Futbol Akademisi'nde 5–14 yaş aralığındaki genç sporcularımız için yeni dönem ön kayıtları devam ediyor. Çocuklarımız yaş gruplarına uygun antrenman programlarıyla temel futbol becerilerini geliştiriyor.",
      "Sitemizdeki online ön kayıt formunu doldurduktan sonra kulüp yetkililerimiz sizinle iletişime geçerek uygun yaş grubu ve deneme antrenmanı hakkında bilgilendirme yapıyor.",
      "Antrenmanlarımız Pelitli Stadyumu, Millet Bahçesi Metin Oktay Tesisleri (Gebze / Kocaeli) adresinde gerçekleştirilmektedir. Detaylı bilgi için 0542 410 69 69 numarasından bize ulaşabilirsiniz.",
    ],
  },
  {
    slug: "kendi-kadronu-kur-kadro-kurucu-yayinda",
    title: "Kendi Kadronu Kur: Kadro Kurucu Yayında",
    date: "2026-12-01",
    category: "Duyuru",
    excerpt:
      "Taraftarlarımız, sporcularımız ve velilerimiz artık sitemizde kendi hayalindeki Altınçağ ilk 11'ini kurup PNG görseli olarak indirebiliyor.",
    body: [
      "Yeni web sitemizle birlikte eğlenceli bir özelliği de devreye aldık: Etkileşimli Kadro Kurucu. Ana sayfa ve Takımlar sayfasında yer alan bu araç sayesinde 6 farklı dizilişten (4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 4-1-4-1, 3-4-3) birini seçebilirsiniz.",
      "Sahadaki oyuncuların isimlerini ve forma numaralarını dilediğiniz gibi düzenleyebilir, yedek kulübesine 9 oyuncuya kadar isim ekleyebilir ve tek dokunuşla kadronuzu yüksek çözünürlüklü PNG posteri olarak cihazınıza kaydedebilirsiniz.",
      "Kendi kadronuzu oluşturun, indirin ve Instagram'da @altincagsporkulubu hesabımızı etiketleyerek paylaşın!",
    ],
  },
  {
    slug: "on-kayit-artik-telefondan-saniyeler-icinde",
    title: "Ön Kayıt Artık Telefondan Saniyeler İçinde",
    date: "2026-11-28",
    category: "Duyuru",
    excerpt:
      "Spor Akademik altyapısıyla online ön kayıt formunu telefonunuzdan QR kodu okutarak ya da tek tıkla doldurabilirsiniz.",
    body: [
      "Kulübümüze başvuru sürecini velilerimiz ve sporcularımız için çok daha hızlı hâle getirdik. Spor Akademik altyapısıyla çalışan online ön kayıt formuna sitemizin her sayfasındaki 'Ön Kayıt' butonundan ulaşabilirsiniz.",
      "Dilerseniz /on-kayit sayfamızı ziyaret ederek kayıt sürecinin adımlarını inceleyebilir, sayfadaki QR kodu telefonunuzun kamerasıyla okutarak formu doğrudan açabilirsiniz.",
      "Formu doldurmanızın ardından kulübümüz en kısa sürede size dönüş yapacaktır.",
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  GALERİ                                                                    */
/* -------------------------------------------------------------------------- */

export type GalleryItem = {
  id: string;
  src?: string;
  alt: string;
  ratio: number;
  caption: string;
  placeholder?: boolean;
};

export const kits = [
  {
    id: "mac-formasi",
    badge: "Resmî Lig",
    title: "Maç Forması",
    subtitle: "Sarı · Siyah Kombin",
    description: "TFF ve KASKF resmî lig müsabakalarında sahaya çıktığımız, Altınçağ armalı resmî maç formamız.",
    image: "/macforma.jpg",
  },
  {
    id: "antrenman-formasi",
    badge: "Akademi & Altyapı",
    title: "Antrenman Forması",
    subtitle: "Siyah · Sarı Set",
    description: "Pelitli Stadyumu'ndaki tüm akademi, altyapı ve A Takım idmanlarında giydiğimiz antrenman setimiz.",
    image: "/antrenman-formasi.jpg",
  },
] as const;

export const gallery: GalleryItem[] = [
  { id: "g1", src: "/macforma.jpg", alt: "Kocaeli Altınçağ SK Maç Forması", ratio: 1, caption: "Resmî Maç Formamız" },
  { id: "g2", src: "/antrenman-formasi.jpg", alt: "Kocaeli Altınçağ SK Antrenman Forması", ratio: 1, caption: "Antrenman Formamız" },
  { id: "g3", alt: "Takım fotoğrafı", ratio: 4 / 5, caption: "Akademi antrenmanı" },
  { id: "g4", alt: "Maç anı", ratio: 16 / 10, caption: "Lig maçı" },
  { id: "g5", alt: "Gol sevinci", ratio: 3 / 4, caption: "Gol sevinci" },
  { id: "g6", alt: "Turnuva", ratio: 4 / 3, caption: "Turnuva" },
];

/* -------------------------------------------------------------------------- */
/*  ÖN KAYIT SAYFASI                                                          */
/* -------------------------------------------------------------------------- */

export const preRegisterSteps = [
  {
    title: "Formu doldur",
    text: "Online ön kayıt formunu telefonundan ya da bilgisayarından birkaç dakikada doldur.",
  },
  {
    title: "Seni arayalım",
    text: "Kulübümüz bilgilerini inceler ve uygun yaş grubu için seninle iletişime geçer.",
  },
  {
    title: "Deneme antrenmanı",
    text: "Pelitli Stadyumu'na gel, antrenörlerimizle tanış ve takımla bir antrenmana çık.",
  },
  {
    title: "Kaydını tamamla",
    text: "Gerekli evraklarla kesin kaydını yap, yeşil-altın formayı giy.",
  },
];

export const preRegisterFaq = [
  {
    q: "Hangi yaş grupları için kayıt alıyorsunuz?",
    a: "5–14 yaş futbol akademimizin yanı sıra U15, U17, U19 ve A Takım kategorilerimiz aktiftir. Her yaş grubu için ön kayıt oluşturabilirsiniz.",
  },
  {
    q: "Antrenmanlar nerede yapılıyor?",
    a: "Antrenmanlarımız Pelitli Stadyumu, Millet Bahçesi Metin Oktay Tesisleri (Gebze / Kocaeli) adresinde gerçekleştirilmektedir.",
  },
  {
    q: "Ön kayıt kesin kayıt mıdır?",
    a: "Hayır. Ön kayıt formu, kulübün sizinle iletişime geçmesi içindir. Kesin kayıt kulüple görüşmenin ardından tamamlanır.",
  },
  {
    q: "Sorularım için kimi arayabilirim?",
    a: "Tüm kayıt ve kulüp soruları için 0542 410 69 69 numarasından bize ulaşabilirsiniz.",
  },
];
