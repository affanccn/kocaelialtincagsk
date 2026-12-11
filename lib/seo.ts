import type { Metadata } from "next";
import { club as defaultClub } from "@/content/site";
import type { SiteContent } from "./site-content";
import { SITE_URL, absoluteUrl } from "./site-url";

type PageMeta = {
  title?: string;
  description?: string;
  path: string;
};

export const defaultDescription = `${defaultClub.name}: 5 yaştan A takıma Gebze'nin futbol kulübü. 5–14 yaş futbol akademisi, altyapı ligleri, A Takım ve online ön kayıt.`;

export function buildMetadata({ title, description = defaultDescription, path }: PageMeta): Metadata {
  const fullTitle = title ? `${title} | ${defaultClub.shortName}` : `${defaultClub.name} | Gebze Futbol Akademisi`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: absoluteUrl(path),
      siteName: defaultClub.name,
      locale: "tr_TR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

/** schema.org SportsOrganization yapılandırılmış verisi */
export function organizationJsonLd(site?: SiteContent) {
  const club = site?.club ?? defaultClub;
  const logoPath = site?.logoUrl || "/logo.png";
  const { contact, social } = club;
  return {
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: club.name,
    legalName: club.officialName,
    alternateName: club.shortName,
    sport: "Soccer",
    url: SITE_URL,
    logo: logoPath.startsWith("http") ? logoPath : absoluteUrl(logoPath),
    image: absoluteUrl("/opengraph-image.png"),
    description: club.description,
    ...(club.foundedYear ? { foundingDate: String(club.foundedYear) } : {}),
    email: contact.email,
    telephone: contact.phones[0]?.tel,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressLocality: contact.addressLocality,
      addressRegion: contact.addressRegion,
      postalCode: contact.postalCode,
      addressCountry: contact.country,
    },
    member: { "@type": "OrganizationRole", roleName: "Başkan", member: { "@type": "Person", name: club.president } },
    sameAs: [social.instagram.url, club.tffUrl, social.facebook, social.youtube, social.x, social.tiktok].filter(Boolean),
  };
}
