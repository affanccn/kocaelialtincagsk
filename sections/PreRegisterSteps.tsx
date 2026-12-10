"use client";

import { motion, useReducedMotion } from "framer-motion";
import { preRegisterSteps } from "@/content/site";
import { PlaceholderBadge } from "@/components/ui/PlaceholderBadge";

/** 4 adımlık animasyonlu ön kayıt süreci. */
export function PreRegisterSteps() {
  const reduce = useReducedMotion();

  return (
    <ol className="relative grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* Masaüstü bağlantı çizgisi */}
      <div aria-hidden className="pointer-events-none absolute left-8 right-8 top-10 hidden h-px bg-gradient-to-r from-gold/10 via-gold/60 to-gold/10 lg:block" />

      {preRegisterSteps.map((step, idx) => (
        <motion.li
          key={step.title}
          initial={reduce ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 0.65, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="card relative flex flex-col p-6 md:p-7"
        >
          <div className="mb-6 flex items-center justify-between">
            <span className="relative z-10 grid h-12 w-12 place-items-center rounded-full border border-gold/50 bg-night font-display text-2xl text-gold-light shadow-[0_0_24px_rgb(var(--c-gold)/0.25)]">
              0{idx + 1}
            </span>
            <PlaceholderBadge show={step.placeholder} />
          </div>
          <h3 className="text-3xl text-chalk">{step.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-chalk/70">{step.text}</p>
        </motion.li>
      ))}
    </ol>
  );
}
