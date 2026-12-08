"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { PICS, type Tet } from "@/lib/generated/tetris";
import { useSite } from "./Providers";

const alt = (id: string) => PICS.find((p) => p[0] === id)?.[1] ?? "";

/* Fotomozaïek: elke foto is een blok van vier vierkanten. De blokken vallen op hun plaats als je scrolt. */
export function Tetris({ data, label }: { data: Tet; label?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const { openPic } = useSite();
  useEffect(() => {
    const ul = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let io: IntersectionObserver | undefined;
    if (!calm) {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((x) => {
            if (x.isIntersecting) {
              x.target.classList.add("in");
              io!.unobserve(x.target);
            }
          }),
        { rootMargin: "140px 60px 0px 60px", threshold: 0.01 }
      );
      ul.classList.add("val");
      [...ul.children].forEach((l) => io!.observe(l));
    }
    return () => io?.disconnect();
  }, []);
  return (
    <ul ref={ref} className={`tet ${data.cls}`} style={data.vars as React.CSSProperties} aria-label={label}>
      {data.items.map((it, k) => (
        <li key={k} style={it.vars as React.CSSProperties}>
          {it.kind === "pic" ? (
            <button type="button" aria-label={`Vergroot: ${alt(it.id)}`} onClick={() => openPic(it.id)}>
              <span className="tt">
                <img src={`/media/${it.id}.jpg`} alt={alt(it.id)} loading="lazy" />
              </span>
            </button>
          ) : (
            <Link href={it.href}>
              <span className={`tt ${it.tone}`}>
                <span className="tx">{it.text}</span>
              </span>
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
