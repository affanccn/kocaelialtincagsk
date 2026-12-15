import { club as defaultClub } from "@/content/site";
import { buildMetadata } from "@/lib/seo";
import { PreRegisterPageClient } from "@/sections/PreRegisterPageClient";

export const metadata = buildMetadata({
  title: "Ön Kayıt",
  description: `${defaultClub.name} futbol akademisi online ön kayıt süreci, Spor Akademik form bağlantısı ve QR kodu.`,
  path: "/on-kayit",
});

export default function PreRegisterPage() {
  return <PreRegisterPageClient />;
}
