import {
  PRE_REGISTER_URL,
  categories,
  club,
  clubFacts,
  hero,
  kits,
  marqueeItems,
  preRegisterFaq,
  preRegisterSteps,
  presidentInfo,
  stats,
  story,
  technicalStaff,
  trainingSchedule,
  trainingScheduleNote,
  values,
  type Match,
  type Person,
  type Stat,
  type TrainingSlot,
} from "@/content/site";

export type PhoneEntry = {
  label: string;
  display: string;
  tel: string;
};

export type CategoryEntry = {
  id: string;
  label: string;
  ages: string;
  groupType: string;
  coach: string;
  coachRole: string;
  summary: string;
};

export type PlayerEntry = {
  id: string;
  name: string;
  number: string;
  position: string;
  categoryId: string;
  photo?: string;
};

export type KitEntry = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
};

export type SponsorEntry = {
  id: string;
  name: string;
  logo?: string;
  url?: string;
};

export type TrackedLeagueEntry = {
  id: string;
  shortLabel: string;
  label: string;
  kategoriId: number;
  ligId: number | null;
  upcomingNote?: string;
};

export type SiteContent = {
  preRegisterUrl: string;
  qrImageUrl: string;
  logoUrl: string;
  club: {
    name: string;
    shortName: string;
    officialName: string;
    tffClubCode: string;
    tffUrl: string;
    city: string;
    district: string;
    foundedYear: number | null;
    president: string;
    slogan: string;
    tagline: string;
    description: string;
    contact: {
      facilityName: string;
      address: string;
      officialAddress: string;
      addressLocality: string;
      addressRegion: string;
      postalCode: string;
      country: string;
      phones: PhoneEntry[];
      email: string;
      mapQuery: string;
    };
    social: {
      instagram: {
        handle: string;
        url: string;
      };
      facebook: string;
      youtube: string;
      x: string;
      tiktok: string;
      whatsapp: string;
    };
  };
  hero: {
    eyebrow: string;
    titleTop: string;
    titleBottom: string;
    lead: string;
    hint: string;
  };
  marqueeItems: string[];
  preRegisterBand: {
    eyebrow: string;
    titleWhite: string;
    titleGold: string;
    description: string;
  };
  stats: Stat[];
  values: Array<{ title: string; text: string }>;
  story: {
    title: string;
    paragraphs: string[];
  };
  clubFacts: Array<{ label: string; title: string; text: string }>;
  management: Person[];
  categories: CategoryEntry[];
  technicalStaff: Person[];
  players: PlayerEntry[];
  trainingSchedule: TrainingSlot[];
  trainingScheduleNote: string;
  kits: KitEntry[];
  sponsorsSection: {
    emptyEyebrow: string;
    emptyTitleWhite: string;
    emptyTitleGold: string;
    ctaLabel: string;
    marqueeTexts: string[];
    items: SponsorEntry[];
  };
  preRegisterSteps: Array<{ title: string; text: string }>;
  preRegisterFaq: Array<{ q: string; a: string }>;
  trackedLeagues: TrackedLeagueEntry[];
  customMatches: Match[];
};

export const defaultSiteContent: SiteContent = {
  preRegisterUrl: PRE_REGISTER_URL,
  qrImageUrl: "",
  logoUrl: "/logo.png",
  club: {
    name: club.name,
    shortName: club.shortName,
    officialName: club.officialName,
    tffClubCode: club.tffClubCode,
    tffUrl: club.tffUrl,
    city: club.city,
    district: club.district,
    foundedYear: club.foundedYear,
    president: club.president,
    slogan: club.slogan,
    tagline: club.tagline,
    description: club.description,
    contact: {
      facilityName: club.contact.facilityName,
      address: club.contact.address,
      officialAddress: club.contact.officialAddress,
      addressLocality: club.contact.addressLocality,
      addressRegion: club.contact.addressRegion,
      postalCode: club.contact.postalCode,
      country: club.contact.country,
      phones: club.contact.phones.map((p) => ({ ...p })),
      email: club.contact.email,
      mapQuery: club.contact.mapQuery,
    },
    social: {
      instagram: { ...club.social.instagram },
      facebook: club.social.facebook,
      youtube: club.social.youtube,
      x: club.social.x,
      tiktok: club.social.tiktok,
      whatsapp: club.social.whatsapp,
    },
  },
  hero: { ...hero },
  marqueeItems: [...marqueeItems],
  preRegisterBand: {
    eyebrow: "5 Yaştan A Takıma · Futbol Akademisi",
    titleWhite: "FORMANI GİY,",
    titleGold: "SAHAYA ÇIK.",
    description: `${club.shortName} 5–14 yaş futbol akademisi ve altyapı/A takım ön kayıtları online alınıyor. Formu birkaç dakikada doldur, seni arayalım.`,
  },
  stats: stats.map((s) => ({ ...s })),
  values: values.map((v) => ({ ...v })),
  story: {
    title: story.title,
    paragraphs: [...story.paragraphs],
  },
  clubFacts: clubFacts.map((f) => ({ ...f })),
  management: [{ ...presidentInfo }],
  categories: categories.map((c) => ({ ...c })),
  technicalStaff: technicalStaff.map((t) => ({ ...t })),
  players: [],
  trainingSchedule: trainingSchedule.map((t) => ({ ...t })),
  trainingScheduleNote,
  kits: kits.map((k) => ({ ...k })),
  sponsorsSection: {
    emptyEyebrow: "Destekçilerimiz",
    emptyTitleWhite: "Sponsorlarımız",
    emptyTitleGold: "Yakında",
    ctaLabel: "Sponsor olmak için bize ulaşın",
    marqueeTexts: [
      "Sponsorlarımız Burada Yer Alacak",
      "Kulübümüze Destek Olun",
      "Gebze Gençliğinin Yanında Olun",
      "Sponsorluk İçin Bize Ulaşın",
    ],
    items: [],
  },
  preRegisterSteps: preRegisterSteps.map((s) => ({ ...s })),
  preRegisterFaq: preRegisterFaq.map((f) => ({ ...f })),
  trackedLeagues: [
    { id: "u19", shortLabel: "U-19", label: "U-19 Ligi · 6. Grup", kategoriId: 31, ligId: 7543 },
    { id: "u17", shortLabel: "U-17", label: "U-17 · 7. Grup", kategoriId: 7, ligId: 7517 },
    {
      id: "u15",
      shortLabel: "U-15",
      label: "U-15 Ligi",
      kategoriId: 8,
      ligId: null,
      upcomingNote:
        "U-15 Ligi sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
    },
    { id: "u14", shortLabel: "U-14", label: "U-14 · 13. Grup", kategoriId: 9, ligId: 7510 },
    {
      id: "u13",
      shortLabel: "U-13",
      label: "U-13 Ligi",
      kategoriId: 10,
      ligId: null,
      upcomingNote:
        "U-13 Ligi sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
    },
    {
      id: "ikinci-kume",
      shortLabel: "2. Küme",
      label: "2. Küme (A Takım)",
      kategoriId: 3,
      ligId: null,
      upcomingNote:
        "2. Küme sezonu henüz başlamadı. Lig KASKF tarafından açıklandığında puan durumu ve fikstür burada otomatik olarak yayınlanacaktır.",
    },
  ],
  customMatches: [],
};

/** Kaydedilmiş kısmi/eski JSON verisini varsayılan şemayla güvenli birleştirir. */
export function mergeSiteContent(partial?: Partial<SiteContent> | null): SiteContent {
  if (!partial || typeof partial !== "object") return structuredClone(defaultSiteContent);

  const d = defaultSiteContent;
  return {
    preRegisterUrl: partial.preRegisterUrl?.trim() || d.preRegisterUrl,
    qrImageUrl: typeof partial.qrImageUrl === "string" ? partial.qrImageUrl : d.qrImageUrl,
    logoUrl: partial.logoUrl?.trim() || d.logoUrl,
    club: {
      ...d.club,
      ...(partial.club ?? {}),
      contact: {
        ...d.club.contact,
        ...(partial.club?.contact ?? {}),
        phones: Array.isArray(partial.club?.contact?.phones) ? partial.club.contact.phones : d.club.contact.phones,
      },
      social: {
        ...d.club.social,
        ...(partial.club?.social ?? {}),
        instagram: {
          ...d.club.social.instagram,
          ...(partial.club?.social?.instagram ?? {}),
        },
      },
    },
    hero: { ...d.hero, ...(partial.hero ?? {}) },
    marqueeItems: Array.isArray(partial.marqueeItems) && partial.marqueeItems.length > 0 ? partial.marqueeItems : d.marqueeItems,
    preRegisterBand: { ...d.preRegisterBand, ...(partial.preRegisterBand ?? {}) },
    stats: Array.isArray(partial.stats) ? partial.stats : d.stats,
    values: Array.isArray(partial.values) ? partial.values : d.values,
    story: {
      title: partial.story?.title ?? d.story.title,
      paragraphs: Array.isArray(partial.story?.paragraphs) ? partial.story.paragraphs : d.story.paragraphs,
    },
    clubFacts: Array.isArray(partial.clubFacts) ? partial.clubFacts : d.clubFacts,
    management: Array.isArray(partial.management) && partial.management.length > 0 ? partial.management : d.management,
    categories: Array.isArray(partial.categories) && partial.categories.length > 0 ? partial.categories : d.categories,
    technicalStaff: Array.isArray(partial.technicalStaff) ? partial.technicalStaff : d.technicalStaff,
    players: Array.isArray(partial.players) ? partial.players : d.players,
    trainingSchedule: Array.isArray(partial.trainingSchedule) ? partial.trainingSchedule : d.trainingSchedule,
    trainingScheduleNote:
      typeof partial.trainingScheduleNote === "string" ? partial.trainingScheduleNote : d.trainingScheduleNote,
    kits: Array.isArray(partial.kits) ? partial.kits : d.kits,
    sponsorsSection: {
      ...d.sponsorsSection,
      ...(partial.sponsorsSection ?? {}),
      marqueeTexts:
        Array.isArray(partial.sponsorsSection?.marqueeTexts) && partial.sponsorsSection.marqueeTexts.length > 0
          ? partial.sponsorsSection.marqueeTexts
          : d.sponsorsSection.marqueeTexts,
      items: Array.isArray(partial.sponsorsSection?.items) ? partial.sponsorsSection.items : d.sponsorsSection.items,
    },
    preRegisterSteps: Array.isArray(partial.preRegisterSteps) ? partial.preRegisterSteps : d.preRegisterSteps,
    preRegisterFaq: Array.isArray(partial.preRegisterFaq) ? partial.preRegisterFaq : d.preRegisterFaq,
    trackedLeagues: (() => {
      if (!Array.isArray(partial.trackedLeagues) || partial.trackedLeagues.length === 0) {
        return d.trackedLeagues;
      }
      const existingIds = new Set(partial.trackedLeagues.map((l) => l.id));
      const missingDefaults = d.trackedLeagues.filter((dl) => !existingIds.has(dl.id));
      return [...partial.trackedLeagues, ...missingDefaults];
    })(),
    customMatches: Array.isArray(partial.customMatches) ? partial.customMatches : d.customMatches,
  };
}
