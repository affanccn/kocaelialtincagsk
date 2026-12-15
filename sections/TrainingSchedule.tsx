"use client";

import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";
import { PinIcon } from "@/components/ui/Icons";

export function TrainingSchedule() {
  const { club, trainingSchedule, trainingScheduleNote } = useSiteContent();
  return (
    <section aria-labelledby="antrenman-programi" className="section border-t border-chalk/10">
      <div className="container">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            index="02"
            eyebrow="Haftalık Çalışma Düzeni"
            title={
              <span id="antrenman-programi">
                ANTRENMAN <span className="text-gold-gradient">PROGRAMI</span>
              </span>
            }
            className="mb-0"
          >
            <span className="inline-flex items-center gap-2 text-chalk/80">
              <PinIcon className="h-4 w-4 shrink-0 text-gold" />
              {club.contact.facilityName}, {club.contact.addressLocality} / {club.contact.addressRegion}
            </span>
          </SectionHeading>

          <PreRegisterButton source="schedule" className="self-start md:self-end">
            Ön Kayıt Yap
          </PreRegisterButton>
        </div>

        <div className="card mt-10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-chalk/10 bg-night/70 font-condensed text-xs uppercase tracking-[0.2em] text-gold">
                  <th className="px-4 py-3.5 sm:px-6">Kategori</th>
                  <th className="px-4 py-3.5 sm:px-6">Günler</th>
                  <th className="px-4 py-3.5 sm:px-6">Saat</th>
                  <th className="hidden px-6 py-3.5 md:table-cell">Sorumlu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chalk/10">
                {trainingSchedule.map((row) => (
                  <tr key={row.group} className="transition-colors hover:bg-chalk/[0.03]">
                    <td className="px-4 py-4 font-display text-xl text-chalk sm:px-6 sm:text-2xl">{row.group}</td>
                    <td className="px-4 py-4 text-chalk/85 sm:px-6">{row.days}</td>
                    <td className="whitespace-nowrap px-4 py-4 font-condensed text-base font-bold tracking-wider text-gold-light sm:px-6">
                      {row.time}
                    </td>
                    <td className="hidden px-6 py-4 text-chalk/70 md:table-cell">{row.coach}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-chalk/10 bg-night/60 px-4 py-4 text-xs text-chalk/70 sm:px-6 sm:text-sm">
            {trainingScheduleNote}
          </div>
        </div>
      </div>
    </section>
  );
}
