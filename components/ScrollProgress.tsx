"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/* Lijnen die meekleuren met de scroll: elk element met data-prog krijgt --p (0 tot 1),
   en elke stap de klasse "in" zodra de lijn eraan toe is. */
export function ScrollProgress() {
  const path = usePathname();
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let raf = 0;
    const prog = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>("[data-prog]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!r.height) return;
        const vh = innerHeight,
          proc = el.classList.contains("proc"),
          flat = proc && innerWidth > 820;
        let p = flat ? (vh * 0.78 - r.top) / (vh * 0.6) : (vh * 0.68 - r.top) / r.height;
        p = calm ? 1 : Math.max(0, Math.min(1, p));
        el.style.setProperty("--p", p.toFixed(4));
        el.querySelectorAll<HTMLElement>("li").forEach((l, i) => {
          const t = flat ? (i + 0.35) / 4 : proc ? (i + 0.3) / 4 : l.offsetTop / el.offsetHeight;
          l.classList.toggle("in", p >= t && p > 0);
        });
      });
    };
    const onScroll = () => {
      raf ||= requestAnimationFrame(prog);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", prog);
    prog();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", prog);
      cancelAnimationFrame(raf);
    };
  }, [path]);
  return null;
}
