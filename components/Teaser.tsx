"use client";
import { useEffect, useRef, useState } from "react";
import { teaser } from "@/lib/data";
import { useSite } from "./Providers";

/* Eén stille voorproef die over een startbeeld komt te liggen, alleen als ze in beeld is. */
export function Teaser({ id }: { id: string }) {
  const { calm, video } = useSite();
  const mark = useRef<HTMLSpanElement>(null);
  const [vis, setVis] = useState(false);
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([x]) => setVis(x.isIntersecting), { threshold: 0.25 });
    io.observe(mark.current!.parentElement!);
    return () => io.disconnect();
  }, []);
  useEffect(() => setOk(false), [id]);
  return (
    <>
      <span ref={mark} hidden />
      {vis && !calm && !video && <video key={id} className={ok ? "ok" : undefined} src={teaser(id)} muted loop playsInline autoPlay onPlaying={() => setOk(true)} />}
    </>
  );
}
