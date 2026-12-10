"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { BallIcon } from "@/components/ui/BallIcon";

// İlk (sunucu) yüklemede geçiş oynatılmaz; yalnızca site içi gezinmelerde.
let hasMounted = false;

/**
 * Sayfa geçişi: Saha çizgisi "wipe" perdesi ve üzerinde yuvarlanan top.
 * app/template.tsx her gezinmede yeniden bağlandığı için burada çalışır.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const animateIn = hasMounted && !reduce;

  useEffect(() => {
    hasMounted = true;
  }, []);

  return (
    <>
      {animateIn && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
          initial={{ clipPath: "inset(0 0% 0 0)" }}
          animate={{ clipPath: "inset(0 0 0 100%)" }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1], delay: 0.05 }}
        >
          <div className="grass-stripes absolute inset-0" />
          {/* Orta saha çizgisi ve santra yuvarlağı */}
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-chalk/70" />
          <div className="absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-chalk/70" />
          <motion.div
            className="absolute top-1/2 -mt-6"
            initial={{ x: "-10vw", rotate: 0 }}
            animate={{ x: "110vw", rotate: 720 }}
            transition={{ duration: 0.8, ease: [0.5, 0, 0.3, 1] }}
          >
            <BallIcon className="h-12 w-12 drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)]" />
          </motion.div>
        </motion.div>
      )}
      <motion.div
        initial={animateIn ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </>
  );
}
