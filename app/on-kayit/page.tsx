import { preRegisterFaq } from "@/content/site";
import { breadcrumbJsonLd, buildMetadata, faqJsonLd } from "@/lib/seo";
import { PreRegisterPageClient } from "@/sections/PreRegisterPageClient";

export const metadata = buildMetadata({
  title: "Futbol Akademisi Ön Kayıt",
  description:
    "Kocaeli Altınçağ Spor Kulübü Gebze 5–14 yaş futbol akademisi ve altyapı online ön kayıt formu, QR kod ve kayıt süreci.",
  path: "/on-kayit",
  keywords: [
    "Kocaeli Altınçağ ön kayıt",
    "Gebze futbol okulu kayıt",
    "Gebze çocuk futbol akademisi kayıt",
    "Spor Akademik Altınçağ",
  ],
});

export default function PreRegisterPage() {
  const breadcrumb = breadcrumbJsonLd([
    { name: "Ana Sayfa", path: "/" },
    { name: "Ön Kayıt", path: "/on-kayit" },
  ]);
  const faq = faqJsonLd(preRegisterFaq);

  return (
    <>
      <PreRegisterPageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
    </>
  );
}
