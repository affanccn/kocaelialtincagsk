import Link from "next/link";
import { club as defaultClub } from "@/content/site";
import { getSiteContent } from "@/lib/site-store";
import { buildMetadata } from "@/lib/seo";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export const metadata = buildMetadata({
  title: "Gizlilik Politikası",
  description: `${defaultClub.name} web sitesi gizlilik, çerezler, ön kayıt yönlendirmesi ve sporcu fotoğrafları bilgilendirmesi.`,
  path: "/gizlilik",
});

export default async function PrivacyPage() {
  const { club, preRegisterUrl } = await getSiteContent();
  const phone = club.contact.phones[0];

  return (
    <div className="pt-[var(--header-h)]">
      <section className="section">
        <div className="container max-w-3xl">
          <SectionHeading
            as="h1"
            index="01"
            eyebrow="Bilgilendirme"
            title={
              <>
                GİZLİLİK <span className="text-gold-gradient">POLİTİKASI</span>
              </>
            }
          >
            Sitemizi kullanırken verilerinizin nasıl korunduğuna dair kısa ve anlaşılır özet.
          </SectionHeading>

          <div className="space-y-6">
            <Reveal className="card p-6 sm:p-8">
              <h2 className="text-3xl text-gold-light">1. Ön Kayıt Formu ve Kişisel Veriler</h2>
              <p className="mt-3 leading-relaxed text-chalk/80">
                Bu web sitesi üzerinden doğrudan kişisel veri veya ön kayıt bilgisi toplanmaz ve saklanmaz.
                Sitedeki &ldquo;Ön Kayıt&rdquo; butonları sizi yeni bir sekmede kulübümüzün kullandığı{" "}
                <a href={preRegisterUrl} target="_blank" rel="noopener noreferrer" className="text-gold-light underline">
                  Spor Akademik
                </a>{" "}
                ön kayıt sayfasına yönlendirir.
              </p>
            </Reveal>

            <Reveal className="card p-6 sm:p-8">
              <h2 className="text-3xl text-gold-light">2. Çocuk ve Sporcu Fotoğrafları</h2>
              <p className="mt-3 leading-relaxed text-chalk/80">
                18 yaş altındaki sporcularımızın ve çocuklarımızın isimleri ve fotoğrafları yalnızca{" "}
                <strong>veli izniyle</strong> yayınlanır. Sitemizde yer alan bir fotoğrafın kaldırılmasını
                isterseniz bize ulaşmanız yeterlidir; en kısa sürede yayından kaldırılır.
              </p>
            </Reveal>

            <Reveal className="card p-6 sm:p-8">
              <h2 className="text-3xl text-gold-light">3. Üçüncü Taraf Hizmetler ve Çerezler</h2>
              <p className="mt-3 leading-relaxed text-chalk/80">
                Sitemizde kulübümüzün Instagram paylaşımlarını göstermek için <strong>Instagram</strong> yerleştirme
                alanı ve tesis konumumuzu göstermek için <strong>Google Haritalar</strong> kullanılmaktadır. Bu
                hizmetler kendi gizlilik politikaları çerçevesinde üçüncü taraf çerezleri kullanabilir. Ayrıca
                sitenin ziyaret yoğunluğunu ve buton kullanımını anonim olarak ölçmek için{" "}
                <strong>Vercel Web Analytics</strong> kullanılır; kişisel kimlik bilgisi saklanmaz.
              </p>
            </Reveal>

            <Reveal className="card p-6 sm:p-8">
              <h2 className="text-3xl text-gold-light">4. İletişim</h2>
              <p className="mt-3 leading-relaxed text-chalk/80">
                Gizlilik veya içerik kaldırma talepleriniz için bizimle doğrudan iletişime geçebilirsiniz:
              </p>
              <ul className="mt-4 space-y-1.5 text-sm text-chalk/80">
                <li>
                  <strong>Kulüp:</strong> {club.officialName}
                </li>
                <li>
                  <strong>Tesis Adresi:</strong> {club.contact.address}, {club.contact.addressLocality} /{" "}
                  {club.contact.addressRegion}
                </li>
                <li>
                  <strong>Resmî Adres:</strong> {club.contact.officialAddress}
                </li>
                {phone && (
                  <li>
                    <strong>Telefon:</strong>{" "}
                    <a href={`tel:${phone.tel}`} className="text-gold-light hover:underline">
                      {phone.display}
                    </a>
                  </li>
                )}
                <li>
                  <strong>E-posta:</strong>{" "}
                  <a href={`mailto:${club.contact.email}`} className="text-gold-light hover:underline">
                    {club.contact.email}
                  </a>
                </li>
              </ul>
              <div className="mt-6">
                <Link href="/iletisim" className="btn-ghost px-5 py-2.5 text-sm">
                  İletişim Sayfasına Git
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
