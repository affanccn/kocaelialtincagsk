import type { Metadata, Viewport } from "next";
import { Anton, Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { club } from "@/content/site";
import { defaultSiteContent } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site-url";
import { buildMetadata, defaultTitle, organizationJsonLd } from "@/lib/seo";
import { SiteContentProvider } from "@/components/providers/SiteContentProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileStickyCTA } from "@/components/layout/MobileStickyCTA";
import { Loader } from "@/components/layout/Loader";
import { ScrollPitch } from "@/components/pitch/ScrollPitch";
import { BallCursor } from "@/components/ui/BallCursor";

const display = Anton({
  weight: "400",
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
  display: "swap",
});
const condensed = Barlow_Condensed({
  weight: ["500", "600", "700"],
  subsets: ["latin", "latin-ext"],
  variable: "--font-condensed",
  display: "swap",
});
const body = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

const base = buildMetadata({ path: "/" });
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  ...base,
  metadataBase: new URL(SITE_URL),
  title: { default: defaultTitle, template: "%s | Kocaeli Altınçağ SK" },
  applicationName: club.name,
  creator: club.name,
  publisher: club.officialName,
  category: "sports",
  keywords: [
    "Kocaeli Altınçağ Spor Kulübü",
    "Altınçağ Spor Kulübü",
    "Kocaeli Altınçağ SK",
    "Altınçağ SK",
    "Kocaeli Altınçağ Eğitim Spor Kulübü",
    "Kocaeli Altınçağ Eğitimspor",
    "Gebze futbol kulübü",
    "Gebze futbol okulu",
    "Gebze futbol akademisi",
    "Pelitli Stadyumu futbol",
    "Kocaeli altyapı futbol",
    "Gebze çocuk futbol kursu",
    "KASKF puan durumu",
    "Altınçağ SK ön kayıt",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  ...(googleVerification ? { verification: { google: googleVerification } } : {}),
  authors: [{ name: club.officialName }],
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#050F09",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={`${display.variable} ${condensed.variable} ${body.variable}`}>
      <body>
        <SiteContentProvider value={defaultSiteContent}>
          <Loader />
          <ScrollPitch />
          <Header />
          <main id="icerik" className="relative">
            {children}
          </main>
          <Footer />
          <MobileStickyCTA />
          <BallCursor />
          <div className="grain" aria-hidden />
        </SiteContentProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(defaultSiteContent)) }}
        />
      </body>
    </html>
  );
}
