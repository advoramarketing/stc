"use client";
import { useRef } from "react";
import Link from "next/link";
import { STRIP, cakeName } from "@/lib/data";
import { Icon } from "./Icon";

/* Kersttaarten op de homepagina, alleen in het kerstseizoen. */
export function KerstStrip() {
  const strip = useRef<HTMLUListElement>(null);
  const scroll = (d: number) => {
    const r = strip.current!;
    r.scrollBy({ left: d * r.clientWidth * 0.6, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className="kx" data-in="kerst">
      <div className="kx-h">
        <div>
          <h2>De kersttaarten zijn er</h2>
          <p>Negen ijstaarten voor 4, 6 of 8 personen. Online kiezen, afhalen in Nieuwpoort.</p>
        </div>
        <div className="row">
          <Link className="btn white" href="/kerstassortiment">
            Naar de kerstwinkel
          </Link>
          <button className="rb" type="button" aria-label="Vorige taarten" onClick={() => scroll(-1)}>
            <Icon name="prev" />
          </button>
          <button className="rb" type="button" aria-label="Volgende taarten" onClick={() => scroll(1)}>
            <Icon name="next" />
          </button>
        </div>
      </div>
      <ul id="strip" ref={strip} tabIndex={0} aria-label="Kersttaarten">
        {STRIP.map((id) => (
          <li key={id}>
            <Link href="/kerstassortiment">
              <img src={`/media/h-${id}.jpg`} alt="" loading="lazy" />
              <b>{cakeName(id)}</b>
              <span>vanaf € 29</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
