"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { poster, teaser, vid } from "@/lib/data";
import { PICS, type Tet } from "@/lib/generated/tetris";
import { Icon } from "./Icon";
import { useSite } from "./Providers";

const alt = (id: string) => PICS.find((p) => p[0] === id)?.[1] ?? "";

/* Fotomozaïek: elke foto is een blok van vier vierkanten. De blokken vallen op hun plaats als je scrolt. */
export function Tetris({ data, label }: { data: Tet; label?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const { openPic, openVid } = useSite();
  useEffect(() => {
    const ul = ref.current!;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    /* Korte stille video's spelen alleen als ze in beeld zijn. */
    const auto = new IntersectionObserver(
      (es) =>
        es.forEach(({ target, isIntersecting }) => {
          const v = target as HTMLVideoElement;
          if (isIntersecting && !calm) {
            if (!v.src) v.src = v.dataset.auto!;
            v.play().catch(() => {});
          } else v.pause();
        }),
      { threshold: 0.3 }
    );
    ul.querySelectorAll("video[data-auto]").forEach((v) => auto.observe(v));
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
    return () => {
      auto.disconnect();
      io?.disconnect();
    };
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
          ) : it.kind === "vid" ? (
            <button type="button" aria-label={`Bekijk de video: ${vid(it.id).titel}`} onClick={() => openVid(it.id)}>
              <span className="tt">
                <video data-auto={teaser(it.id)} poster={poster(it.id)} muted loop playsInline preload="none" aria-hidden="true" />
                <span className="vt">
                  <span className="pb">
                    <Icon name="play" />
                  </span>
                  {vid(it.id).titel}
                </span>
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
