import type { Metadata, Viewport } from "next";
import { Anton, Barlow_Condensed, Inter } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { club } from "@/content/site";
import { getSiteContent } from "@/lib/site-store";
import { SITE_URL } from "@/lib/site-url";
import { buildMetadata, organizationJsonLd } from "@/lib/seo";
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

export const metadata: Metadata = {
  ...base,
  metadataBase: new URL(SITE_URL),
  title: { default: base.title as string, template: `%s | ${club.shortName}` },
  applicationName: club.name,
  keywords: ["Altınçağ Spor Kulübü", "Kocaeli Altınçağ", "Gebze futbol okulu", "Gebze futbol akademisi", "Kocaeli altyapı futbol", "çocuk futbol kursu Gebze", "ön kayıt"],
  authors: [{ name: club.officialName }],
  formatDetection: { telephone: true, email: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#050F09",
  colorScheme: "dark",
};

export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const site = await getSiteContent();

  return (
    <html lang="tr" className={`${display.variable} ${condensed.variable} ${body.variable}`}>
      <body>
        <SiteContentProvider value={site}>
          <Loader />
          <ScrollPitch />
          <Header />
          <main id="icerik" className="relative">
            {children}
          </main>
          <Footer />
          <MobileStickyCTA />
          <BallCursor />
          <Analytics />
          <div className="grain" aria-hidden />
        </SiteContentProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(site)) }}
        />
      </body>
    </html>
  );
}
