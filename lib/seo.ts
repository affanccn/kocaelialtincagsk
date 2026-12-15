import type { Metadata } from "next";
import { club as defaultClub } from "@/content/site";
import type { SiteContent } from "./site-content";
import { SITE_URL, absoluteUrl } from "./site-url";

type PageMeta = {
  title?: string;
  description?: string;
  path: string;
  keywords?: string[];
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
};

export const defaultTitle = "Kocaeli Altınçağ Spor Kulübü | Gebze Futbol Kulübü & Akademisi";
export const defaultDescription =
  "Kocaeli Altınçağ Spor Kulübü (Altınçağ SK) resmî web sitesi. Gebze Pelitli Stadyumu'nda 5–14 yaş futbol akademisi, U11–U19 altyapı takımları, A Takım, KASKF fikstür & puan durumu ve online ön kayıt.";

function resolveAssetUrl(path?: string) {
  const target = path || "/opengraph-image.png";
  return target.startsWith("http") ? target : absoluteUrl(target);
}

export function buildMetadata({
  title,
  description = defaultDescription,
  path,
  keywords,
  image = "/opengraph-image.png",
  type = "website",
  publishedTime,
  noIndex = false,
}: PageMeta): Metadata {
  const fullTitle = title ? `${title} | Kocaeli Altınçağ SK` : defaultTitle;
  const canonicalUrl = absoluteUrl(path);
  const imageUrl = resolveAssetUrl(image);

  return {
    title: { absolute: fullTitle },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: defaultClub.name,
      locale: "tr_TR",
      type,
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [imageUrl],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: {
              index: false,
              follow: false,
            },
          },
        }
      : {}),
  };
}

/** schema.org @graph: WebSite + SportsOrganization/LocalBusiness yapılandırılmış verisi */
export function organizationJsonLd(site?: SiteContent) {
  const club = site?.club ?? defaultClub;
  const logoPath = site?.logoUrl || "/logo.png";
  const absoluteLogoUrl = resolveAssetUrl(logoPath);
  const { contact, social } = club;

  const postalAddress = {
    "@type": "PostalAddress",
    streetAddress: contact.address,
    addressLocality: contact.addressLocality,
    addressRegion: contact.addressRegion,
    postalCode: contact.postalCode,
    addressCountry: contact.country,
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: club.name,
        alternateName: [club.shortName, "Kocaeli Altınçağ SK", "Altınçağ Spor Kulübü", club.officialName],
        inLanguage: "tr-TR",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": ["SportsOrganization", "LocalBusiness"],
        "@id": `${SITE_URL}/#organization`,
        name: club.name,
        legalName: club.officialName,
        alternateName: [
          "Altınçağ SK",
          "Kocaeli Altınçağ SK",
          "Altınçağ Spor Kulübü",
          "Gebze Altınçağ Spor Kulübü",
          "Kocaeli Altınçağ Eğitimspor",
        ],
        sport: "Football",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: absoluteLogoUrl,
          width: 512,
          height: 512,
        },
        image: absoluteUrl("/opengraph-image.png"),
        description: club.description,
        identifier: {
          "@type": "PropertyValue",
          name: "TFF Kulüp Kodu",
          value: club.tffClubCode,
        },
        ...(club.foundedYear ? { foundingDate: String(club.foundedYear) } : {}),
        email: contact.email,
        telephone: contact.phones[0]?.tel,
        areaServed: [
          { "@type": "City", name: "Gebze" },
          { "@type": "AdministrativeArea", name: "Kocaeli" },
        ],
        address: postalAddress,
        location: {
          "@type": "SportsActivityLocation",
          name: contact.facilityName,
          address: postalAddress,
        },
        knowsAbout: [
          "Futbol Akademisi",
          "Altyapı Futbol Eğitimi",
          "TFF Amatör Futbol Ligleri",
          "KASKF Ligleri",
          "Çocuk Futbol Okulu",
        ],
        member: {
          "@type": "OrganizationRole",
          roleName: "Başkan",
          member: { "@type": "Person", name: club.president },
        },
        sameAs: [social.instagram.url, club.tffUrl, social.facebook, social.youtube, social.x, social.tiktok].filter(
          Boolean,
        ),
      },
    ],
  };
}

/** schema.org BreadcrumbList yapılandırılmış verisi */
export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** schema.org FAQPage yapılandırılmış verisi */
export function faqJsonLd(items: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

/** schema.org NewsArticle yapılandırılmış verisi */
export function newsArticleJsonLd(item: {
  title: string;
  excerpt: string;
  slug: string;
  date: string;
  category: string;
  image?: string;
}) {
  const url = absoluteUrl(`/haberler/${item.slug}`);
  const parsed = new Date(item.date);
  const isoDate = Number.isNaN(parsed.getTime()) ? item.date : parsed.toISOString();

  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: item.title,
    description: item.excerpt,
    datePublished: isoDate,
    dateModified: isoDate,
    inLanguage: "tr-TR",
    articleSection: item.category,
    image: [resolveAssetUrl(item.image)],
    author: {
      "@type": "Organization",
      name: defaultClub.name,
      url: SITE_URL,
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}
