"use client";
import { useRef } from "react";
import Link from "next/link";
import { STRIP } from "@/lib/data";
import { PERSONS, euro } from "@/lib/settings";
import { useSite } from "./Providers";
import { Icon } from "./Icon";

/* Kersttaarten op de homepagina, alleen in het kerstseizoen. */
export function KerstStrip() {
  const strip = useRef<HTMLUListElement>(null);
  const { settings } = useSite();
  const taarten = STRIP.map((id) => settings.taarten.find((t) => t.id === id)!).filter((t) => t?.actief);
  const vanaf = euro(Math.min(...PERSONS.map((p) => settings.taartPrijzen[p])));
  if (!taarten.length) return null;
  const scroll = (d: number) => {
    const r = strip.current!;
    r.scrollBy({ left: d * r.clientWidth * 0.6, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section className="kx" data-in="kerst">
      <div className="kx-h">
        <div>
          <h2>De kersttaarten zijn er</h2>
          <p>IJstaarten voor 4, 6 of 8 personen. Online kiezen, afhalen in Nieuwpoort.</p>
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
        {taarten.map(({ id, naam }) => (
          <li key={id}>
            <Link href="/kerstassortiment">
              <img src={`/media/h-${id}.jpg`} alt="" loading="lazy" />
              <b>{naam}</b>
              <span>vanaf {vanaf}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
