/**
 * ============================================================================
 *  ALTINÇAĞ SPOR KULÜBÜ: TÜM SİTE İÇERİĞİ
 * ============================================================================
 *  Sitedeki bütün metin ve veriler bu dosyadan gelir.
 *
 *  - `placeholder: true` olan kayıtlar ÖRNEK veridir; gerçek bilgiyle
 *    değiştirdikten sonra `placeholder` alanını silin ya da `false` yapın.
 *    (Sitede bu kayıtların yanında küçük bir "örnek" rozeti görünür.
 *    Rozetleri tamamen gizlemek için SHOW_PLACEHOLDER_BADGES = false yapın.)
 *  - "TODO:" ile başlayan yorumlar doğrulanması gereken bilgileri gösterir.
 *  - Kaynaklar: TFF kulüp sayfası (kulupId=977) ve Instagram profil bilgisi.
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
  /** Kısa / marka adı (Instagram'da kullanılan) */
  name: "Kocaeli Altınçağ Spor Kulübü",
  shortName: "Altınçağ SK",
  /** TFF'deki resmî tescilli ad */
  officialName: "Kocaeli Altınçağ Eğitim Spor Kulübü",
  tffClubCode: "012740",
  tffUrl: "https://www.tff.org/Default.aspx?pageId=28&kulupId=977",
  city: "Kocaeli",
  district: "Gebze",
  /** TODO: Logoda bir kuruluş yılı var ama okunamadı. Doğrulayıp yazın (örn. 1989). */
  foundedYear: null as number | null,
  president: "Şamil Ayyıldız",
  slogan: "Altın Çağ Sahada Başlar",
  tagline: "Gebze'nin futbol okulu: 5–14 yaş altyapıdan A takıma.",
  description:
    "Kocaeli Altınçağ Spor Kulübü; Gebze merkezli, TFF'ye kayıtlı bir futbol kulübüdür. 5–14 yaş altyapı gruplarıyla futbol akademisi yürütür, TFF resmî lig maçlarına katılır ve A takım çalışmalarını sürdürür.",
  colors: {
    primary: "#0D351A",
    secondary: "#DBA348",
    note: "Logodan çıkarılmıştır: zümrüt yeşil ve altın",
  },
  contact: {
    address: "Güzeller Mah. Şht. Mevlüt Duru Cad. Amatör Spor Evi",
    addressLocality: "Gebze",
    addressRegion: "Kocaeli",
    postalCode: "41400", // TODO: posta kodunu doğrulayın
    country: "TR",
    phones: [
      { label: "Kulüp Hattı", display: "0542 410 69 69", tel: "+905424106969" },
      { label: "Akademi / Kayıt", display: "0531 329 61 69", tel: "+905313296169" },
    ],
    email: "kocaelialtincagspor@hotmail.com",
    /** Harita araması (Google Maps embed, API anahtarı gerektirmez) */
    mapQuery: "Güzeller Mahallesi Şehit Mevlüt Duru Caddesi Gebze Kocaeli",
    /** TODO: Antrenman saatlerini kulüpten alın. */
    hours: { text: "Antrenman saatleri için kulübü arayın", placeholder: true },
  },
  social: {
    instagram: {
      handle: "altincagsporkulubu",
      url: "https://www.instagram.com/altincagsporkulubu/",
      /** Aralık 2026'da Instagram profilinden alınmıştır. */
      followers: 849,
      posts: 206,
    },
    /** Diğer hesaplar varsa doldurun (boş olanlar sitede gösterilmez). */
    facebook: "",
    youtube: "",
    x: "",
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
  lead: "Topu sen yönet: Vur, kaleye gönder, golü at. Sonra gerçek sahaya, bizim akademimize gel.",
  hint: "Topa tıkla ya da dokun, vur!",
};

export const marqueeItems = [
  "Altın Çağ Sahada Başlar",
  "5–14 Yaş Futbol Akademisi",
  "TFF Resmî Lig Maçları",
  "A Takım Çalışmaları",
  "Gebze · Kocaeli",
  "Ön Kayıtlar Açık",
];

/** Sponsorlar. Gerçek sponsor bilgisi yok. */
export const sponsors = [
  { name: "Sponsor Alanı 1", url: "", placeholder: true },
  { name: "Sponsor Alanı 2", url: "", placeholder: true },
  { name: "Sponsor Alanı 3", url: "", placeholder: true },
  { name: "Sponsor Alanı 4", url: "", placeholder: true },
];

export type Stat = {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  placeholder?: boolean;
  note?: string;
};

export const stats: Stat[] = [
  { label: "Yaş aralığı akademi", value: 14, prefix: "5–", note: "Instagram profili" },
  { label: "Lisanslı oyuncu", value: 120, suffix: "+", placeholder: true },
  { label: "Takım / yaş grubu", value: 6, placeholder: true },
  { label: "Sezonluk maç", value: 80, suffix: "+", placeholder: true },
];

export const values = [
  {
    title: "Disiplin",
    text: "Antrenmana zamanında gelmek, takım arkadaşına saygı. Saha dışındaki karakter sahaya yansır.",
  },
  {
    title: "Gelişim",
    text: "Her çocuğun kendi temposunda gelişmesi. Sonuçtan önce teknik, oyun zekâsı ve özgüven.",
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

/* -------------------------------------------------------------------------- */
/*  KULÜP SAYFASI                                                             */
/* -------------------------------------------------------------------------- */

export const story = {
  title: "Gebze'den Yükselen Altın Çağ",
  paragraphs: [
    "Kocaeli Altınçağ Eğitim Spor Kulübü, Gebze'de futbolu bir eğitim aracı olarak gören bir kulüp. Adındaki 'Eğitim' kelimesi tesadüf değil: Biz önce iyi insan, sonra iyi futbolcu yetiştirmeye inanıyoruz.",
    "Futbol akademimizde 5–14 yaş arası çocuklar yaş gruplarına göre çalışıyor; büyüdükçe TFF resmî lig maçlarında forma giyiyor. A takım çalışmalarımızla altyapıdan yetişen oyunculara üst basamakta da yol açıyoruz.",
    "Logomuzdaki saat kulesi ve köprü, bu topraklara olan bağlılığımızı; altın 'A' ise her çocuğun kendi altın çağını sahada yazabileceğine olan inancımızı simgeliyor.",
  ],
};

export type TimelineItem = { year: string; title: string; text: string; placeholder?: boolean };

/** TODO: Kulüp tarihçesini yönetimle doğrulayın. Aşağıdakiler örnektir. */
export const timeline: TimelineItem[] = [
  { year: "Kuruluş", title: "Kulüp kuruldu", text: "Gebze'de gençleri futbol ve spor kültürüyle buluşturmak amacıyla yola çıkıldı." },
  { year: "Altyapı", title: "Futbol akademisi açıldı", text: "5–14 yaş gruplarına yönelik sistemli altyapı ve temel futbol eğitimi başlatıldı." },
  { year: "Ligler", title: "TFF liglerinde ilk sezon", text: "Altyapı takımlarımız TFF ve KASKF resmî liglerinde sahaya çıkmaya başladı." },
  { year: "2026", title: "Online ön kayıt", text: "Spor Akademik üzerinden online ön kayıt sistemine geçildi." },
  { year: "Bugün", title: "Yeni sezon, yeni yetenekler", text: "5–14 yaş akademi grupları, TFF resmî lig maçları ve A takım çalışmaları devam ediyor." },
];

export type Person = { name: string; role: string; photo?: string; placeholder?: boolean };

export const management: Person[] = [
  { name: "Şamil Ayyıldız", role: "Kulüp Başkanı" },
  { name: "Arda Yıldırım", role: "Başkan Yardımcısı" },
];

/* -------------------------------------------------------------------------- */
/*  TAKIMLAR & KADRO                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Kategoriler. Instagram: "5–14 yaş altyapı grupları", "A Takım çalışmaları".
 * Web aramasında U12 / U14 / U17 / U19 liglerinde maç kayıtları görülmüştür.
 * TODO: Güncel sezon kategorilerini doğrulayın.
 */
export const categories = [
  { id: "a-takim", label: "A Takım", ages: "Senyör" },
  { id: "u19", label: "U19", ages: "17–19 yaş" },
  { id: "u17", label: "U17", ages: "15–17 yaş" },
  { id: "u14", label: "U14", ages: "13–14 yaş" },
  { id: "u12", label: "U12", ages: "11–12 yaş" },
  { id: "akademi", label: "Akademi", ages: "5–10 yaş" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];

export type Position = "KL" | "DF" | "OS" | "FV";

export const positionNames: Record<Position, string> = {
  KL: "Kaleci",
  DF: "Defans",
  OS: "Orta Saha",
  FV: "Forvet",
};

export type Player = {
  id: string;
  name: string;
  number: number;
  position: Position;
  /** Taktik tahtasındaki rol etiketi (örn. "SĞB", "STP") */
  role: string;
  category: CategoryId;
  birthYear?: number;
  foot?: "Sağ" | "Sol" | "İki ayak";
  photo?: string; // public/ altındaki yol, örn. "/kadro/oyuncu-10.jpg"
  placeholder?: boolean;
};

/**
 * KADRO: Gerçek oyuncu bilgisi paylaşılmadığı için TÜMÜ ÖRNEKTİR.
 * Reşit olmayan oyuncuların ad/fotoğraf yayını için veli izni almayı unutmayın.
 * İlk 11'deki sıralama taktik tahtası (4-4-2) dizilişini belirler:
 * [KL, SĞB, STP, STP, SLB, SĞK, MO, MO, SLK, FV, FV]
 */
const firstEleven: Array<Pick<Player, "position" | "role" | "number">> = [
  { position: "KL", role: "KL", number: 1 },
  { position: "DF", role: "SĞB", number: 2 },
  { position: "DF", role: "STP", number: 4 },
  { position: "DF", role: "STP", number: 5 },
  { position: "DF", role: "SLB", number: 3 },
  { position: "OS", role: "SĞK", number: 7 },
  { position: "OS", role: "MO", number: 8 },
  { position: "OS", role: "MO", number: 6 },
  { position: "OS", role: "SLK", number: 11 },
  { position: "FV", role: "FV", number: 9 },
  { position: "FV", role: "FV", number: 10 },
];

export const players: Player[] = categories.flatMap((cat) =>
  firstEleven.map((p, i) => ({
    id: `${cat.id}-${p.number}`,
    name: `Oyuncu ${p.number}`,
    number: p.number,
    position: p.position,
    role: p.role,
    category: cat.id,
    foot: (i % 3 === 0 ? "Sol" : "Sağ") as Player["foot"],
    placeholder: true,
  })),
);

export const formation = {
  name: "4-4-2",
  /** Dikey saha üzerindeki konumlar (% cinsinden, x: soldan, y: üstten). İlk 11 sırasıyla. */
  positions: [
    { x: 50, y: 90 },
    { x: 85, y: 70 },
    { x: 62, y: 74 },
    { x: 38, y: 74 },
    { x: 15, y: 70 },
    { x: 85, y: 45 },
    { x: 62, y: 50 },
    { x: 38, y: 50 },
    { x: 15, y: 45 },
    { x: 62, y: 22 },
    { x: 38, y: 22 },
  ],
};

export const technicalStaff: Person[] = [
  { name: "İsim Soyisim", role: "Teknik Sorumlu", placeholder: true },
  { name: "İsim Soyisim", role: "A Takım Antrenörü", placeholder: true },
  { name: "İsim Soyisim", role: "Altyapı Antrenörü", placeholder: true },
  { name: "İsim Soyisim", role: "Kaleci Antrenörü", placeholder: true },
  { name: "İsim Soyisim", role: "Atletik Performans", placeholder: true },
  { name: "İsim Soyisim", role: "Malzemeci", placeholder: true },
];

/* -------------------------------------------------------------------------- */
/*  MAÇLAR                                                                    */
/* -------------------------------------------------------------------------- */

export type Match = {
  id: string;
  /** ISO tarih, Türkiye saati: "2026-12-20T11:00:00+03:00" */
  date: string;
  category: string;
  competition: string;
  home: string;
  away: string;
  venue: string;
  /** Oynanmış maçlar için skor; oynanmamışlarda boş bırakın */
  score?: { home: number; away: number };
  placeholder?: boolean;
};

const US = club.shortName;

/** TODO: Fikstürü TFF / Kocaeli ASKF'den güncelleyin. TÜMÜ ÖRNEKTİR. */
export const matches: Match[] = [
  { id: "m1", date: "2026-11-15T11:00:00+03:00", category: "U14", competition: "U14 Ligi", home: US, away: "Rakip Takım A", venue: "Gebze / Kocaeli", score: { home: 3, away: 1 } },
  { id: "m2", date: "2026-11-22T13:00:00+03:00", category: "U17", competition: "U17 Ligi", home: "Rakip Takım B", away: US, venue: "Gebze / Kocaeli", score: { home: 1, away: 1 } },
  { id: "m3", date: "2026-11-29T11:00:00+03:00", category: "U12", competition: "U12 Ligi", home: US, away: "Rakip Takım C", venue: "Gebze / Kocaeli", score: { home: 4, away: 2 } },
  { id: "m4", date: "2026-12-06T14:00:00+03:00", category: "A Takım", competition: "Amatör Lig", home: "Rakip Takım D", away: US, venue: "Gebze / Kocaeli", score: { home: 0, away: 2 } },
  { id: "m5", date: "2026-12-20T11:00:00+03:00", category: "U14", competition: "U14 Ligi", home: US, away: "Rakip Takım E", venue: "Gebze / Kocaeli" },
  { id: "m6", date: "2026-12-27T13:00:00+03:00", category: "U17", competition: "U17 Ligi", home: "Rakip Takım F", away: US, venue: "Gebze / Kocaeli" },
  { id: "m7", date: "2027-01-10T11:00:00+03:00", category: "A Takım", competition: "Amatör Lig", home: US, away: "Rakip Takım G", venue: "Gebze / Kocaeli" },
];

/* -------------------------------------------------------------------------- */
/*  HABERLER                                                                  */
/* -------------------------------------------------------------------------- */

export type NewsItem = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  category: "Duyuru" | "Akademi" | "Maç" | "Kulüp";
  excerpt: string;
  body: string[];
  image?: string; // public/ altındaki görsel yolu
  placeholder?: boolean;
};

export const news: NewsItem[] = [
  {
    slug: "futbol-akademisi-kayitlari-devam-ediyor",
    title: "5–14 Yaş Futbol Akademisi Kayıtları Devam Ediyor",
    date: "2026-12-08",
    category: "Akademi",
    excerpt: "Gebze'de 5–14 yaş arası genç yetenekler için futbol akademisi kayıtlarımız tüm hızıyla sürüyor.",
    body: [
      "Kocaeli Altınçağ Spor Kulübü Futbol Akademisi olarak 5–14 yaş aralığındaki çocuklarımıza temel futbol eğitimi, koordinasyon ve takım bilinci kazandırıyoruz.",
      "Yaş gruplarına göre planlanan antrenman programlarımızla sporcularımız hem fiziksel hem de mental olarak gelişim gösteriyor; ilerleyen yaşlarda TFF resmî liglerinde forma giyme şansı yakalıyor.",
      "Ön kayıt için sitemizdeki 'Ön Kayıt' butonunu kullanabilir veya 0531 329 61 69 / 0542 410 69 69 numaralarından bize ulaşabilirsiniz.",
    ],
  },
  {
    slug: "u17-takimimiz-deplasmandan-puanla-dondu",
    title: "U-17 Takımımız Deplasmandan Puanla Döndü",
    date: "2026-12-06",
    category: "Maç",
    excerpt: "U-17 7. Grup'ta mücadele eden takımımız, yüksek tempolu geçen karşılaşmada 3-3 berabere kalarak hanesine önemli bir puan yazdırdı.",
    body: [
      "Kocaeli U-17 7. Grup 9. hafta mücadelesinde deplasmanda Gebze Balkanspor ile karşılaşan takımımız, izleyenlere bol gollü ve heyecanlı bir mücadele izletti.",
      "Son düdüğe kadar oyun disiplininden kopmayan genç oyuncularımızı ve teknik ekibimizi tebrik ediyor, önümüzdeki hafta oynanacak Darıca Kültür ve Martı Spor karşılaşmasında başarılar diliyoruz.",
    ],
  },
  {
    slug: "online-on-kayit-sistemi-yayinda",
    title: "Online Ön Kayıt Sistemi Yayında",
    date: "2026-11-28",
    category: "Duyuru",
    excerpt: "Velilerimiz artık Spor Akademik altyapısıyla ön kayıt formunu telefonlarından saniyeler içinde doldurabiliyor.",
    body: [
      "Kulübümüze katılmak isteyen sporcular ve veliler için kayıt sürecini kolaylaştırdık. Sitemizin her sayfasında yer alan 'Ön Kayıt' butonu veya /on-kayit sayfasındaki QR kod üzerinden forma doğrudan ulaşabilirsiniz.",
      "Formu doldurduktan sonra kulüp yetkililerimiz uygun yaş grubu ve antrenman günleri hakkında sizinle iletişime geçecektir.",
    ],
  },
  {
    slug: "hafta-sonu-altyapi-mac-programi",
    title: "Hafta Sonu Altyapı Maçlarımız Pelitli Stadı'nda",
    date: "2026-11-20",
    category: "Kulüp",
    excerpt: "U-12 ve U-17 takımlarımız hafta sonu Gebze Pelitli Stadı'nda sahaya çıkıyor. Tüm ailelerimizi tribüne bekliyoruz.",
    body: [
      "KASKF haftalık maç programına göre altyapı takımlarımız bu hafta sonu Gebze Pelitli Stadı'nda önemli lig karşılaşmalarına çıkacak.",
      "Güncel maç saatlerini ve canlı puan durumunu sitemizin Maçlar bölümünden takip edebilir, tribünde çocuklarımıza destek olabilirsiniz.",
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  GALERİ                                                                    */
/* -------------------------------------------------------------------------- */

export type GalleryItem = {
  id: string;
  /** public/galeri/ altına görsel koyup yolunu yazın, örn. "/galeri/mac-1.jpg" */
  src?: string;
  alt: string;
  /** Masonry için oran (genişlik / yükseklik) */
  ratio: number;
  caption: string;
  placeholder?: boolean;
};

/** TODO: Instagram'daki fotoğrafları public/galeri/ altına ekleyip src alanını doldurun. */
export const gallery: GalleryItem[] = [
  { id: "g1", alt: "Antrenman", ratio: 4 / 5, caption: "Akademi antrenmanı", placeholder: true },
  { id: "g2", alt: "Maç anı", ratio: 16 / 10, caption: "Lig maçı", placeholder: true },
  { id: "g3", alt: "Takım fotoğrafı", ratio: 1, caption: "Takım fotoğrafı", placeholder: true },
  { id: "g4", alt: "Gol sevinci", ratio: 3 / 4, caption: "Gol sevinci", placeholder: true },
  { id: "g5", alt: "Kupa", ratio: 4 / 3, caption: "Turnuva", placeholder: true },
  { id: "g6", alt: "Isınma", ratio: 1, caption: "Maç öncesi ısınma", placeholder: true },
  { id: "g7", alt: "Akademi", ratio: 4 / 5, caption: "Minikler grubu", placeholder: true },
  { id: "g8", alt: "Tribün", ratio: 16 / 9, caption: "Aileler tribünde", placeholder: true },
  { id: "g9", alt: "Forma", ratio: 3 / 4, caption: "Yeşil-altın forma", placeholder: true },
];

/* -------------------------------------------------------------------------- */
/*  ÖN KAYIT SAYFASI                                                          */
/* -------------------------------------------------------------------------- */

/** TODO: Adımları kulüple doğrulayın (özellikle deneme antrenmanı süreci). */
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
    text: "Sahaya gel, antrenörlerimizle tanış, takımla bir antrenmana çık.",
    placeholder: true,
  },
  {
    title: "Kaydını tamamla",
    text: "Gerekli evraklarla kesin kaydını yap, yeşil-altın formayı giy.",
    placeholder: true,
  },
];

export const preRegisterFaq = [
  {
    q: "Hangi yaş grupları için kayıt alıyorsunuz?",
    a: "Futbol akademimiz 5–14 yaş altyapı gruplarına kayıt alıyor. Daha büyük yaşlar için kulübümüzle iletişime geçin.",
  },
  {
    q: "Ön kayıt kesin kayıt mıdır?",
    a: "Hayır. Ön kayıt formu, kulübün sizinle iletişime geçmesi içindir. Kesin kayıt kulüple görüşmenin ardından tamamlanır.",
  },
  {
    q: "Sorularım için kimi arayabilirim?",
    a: "Akademi ve kayıt için 0531 329 61 69, kulüp hattı için 0542 410 69 69 numaralarını arayabilirsiniz.",
  },
];
