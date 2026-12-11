"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { navigation } from "@/content/site";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { PreRegisterButton } from "@/components/ui/PreRegisterButton";

export function Header() {
  const { club } = useSiteContent();
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#icerik"
        className="sr-only z-[80] rounded bg-gold px-4 py-2 font-bold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        İçeriğe geç
      </a>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled || open ? "border-b border-chalk/10 bg-night/80 backdrop-blur-xl" : "border-b border-transparent",
        )}
      >
        <div className="container flex h-[var(--header-h)] items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3.5" aria-label={`${club.name}: Ana sayfa`}>
            <Logo size={60} priority className="h-11 w-11 shrink-0 transition-transform duration-500 group-hover:rotate-[360deg] sm:h-14 sm:w-14 md:h-[60px] md:w-[60px]" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate font-display text-xl uppercase tracking-wide text-chalk sm:text-2xl md:text-[28px]">Altınçağ</span>
              <span className="mt-0.5 truncate font-condensed text-[10px] font-semibold uppercase tracking-[0.22em] text-gold sm:text-xs sm:tracking-[0.3em] md:text-[13px]">Spor Kulübü</span>
            </span>
          </Link>

          <nav aria-label="Ana menü" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "relative block px-4 py-2 font-condensed text-[15px] font-semibold uppercase tracking-[0.14em] transition-colors",
                      isActive(item.href) ? "text-gold-light" : "text-chalk/80 hover:text-chalk",
                    )}
                  >
                    {item.label}
                    {isActive(item.href) && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-4 -bottom-0.5 h-[2px] bg-gold"
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <PreRegisterButton source="header" size="sm" magnetic className="px-3.5 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-[15px]">
              Ön Kayıt
            </PreRegisterButton>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobil-menu"
              aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-chalk/20 lg:hidden"
            >
              <span className={cn("absolute h-[2px] w-5 bg-chalk transition-transform duration-300", open ? "rotate-45" : "-translate-y-[5px]")} />
              <span className={cn("absolute h-[2px] w-5 bg-chalk transition-transform duration-300", open ? "-rotate-45" : "translate-y-[5px]")} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobil-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menü"
            className="fixed inset-0 z-40 flex flex-col bg-night pt-[var(--header-h)] lg:hidden"
            initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at calc(100% - 44px) 36px)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "circle(0% at calc(100% - 44px) 36px)" }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="grass-stripes absolute inset-0 -z-10 opacity-60" />
            <nav aria-label="Mobil menü" className="container flex flex-1 flex-col justify-center">
              <ul className="space-y-1">
                {[{ href: "/", label: "Ana Sayfa" }, ...navigation].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={cn(
                        "block font-display text-5xl uppercase leading-tight sm:text-6xl",
                        pathname === item.href ? "text-gold-gradient" : "text-chalk",
                      )}
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-10">
                <PreRegisterButton source="menu" size="lg">
                  Ön Kayıt Formuna Git
                </PreRegisterButton>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
