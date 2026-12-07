"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { type Kind, PERSONS, euro } from "@/lib/settings";
import { VidButton, useSite } from "./Providers";

const FILTERS: [Kind, string][] = [
  ["", "Alle taarten"],
  ["fruit", "Met fruit"],
  ["choc", "Met chocolade"],
  ["kar", "Karamel, koffie en noten"],
];

export function Shop() {
  const { add, openCake, openMand, calm, settings } = useSite();
  const taarten = settings.taarten.filter((t) => t.actief);
  const [filter, setFilter] = useState<Kind>("");
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const hero = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!calm) hero.current?.play().catch(() => {});
  }, [calm]);
  return (
    <>
      {/* Buiten het kerstseizoen is de winkel dicht. */}
      <div data-in="kerst">
        <section className="shero">
          <div className="wrap">
            <div>
              <h1>Kersttaarten</h1>
              <p>IJstaarten, met de hand afgewerkt. Kies online, haal af in Nieuwpoort.</p>
            </div>
            <video ref={hero} src="/media/hero-kerst.mp4" poster="/media/hero-kerst.jpg" muted loop playsInline aria-hidden="true" />
            <div className="fil" role="group" aria-label="Filter op smaak">
              {FILTERS.filter(([k]) => !k || taarten.some((t) => t.kind === k)).map(([k, label]) => (
                <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>
        <section className="wrap shopg">
          <ul className="cakes">
            {taarten.map(({ id, naam, kind }) => {
              const size = sizes[id] ?? 6;
              return (
                <li key={id} hidden={!!filter && kind !== filter}>
                  <form
                    className="cake"
                    onSubmit={(e) => {
                      e.preventDefault();
                      add(id, size, 1);
                      openMand(`${naam} voor ${size} personen zit in je mandje.`);
                    }}
                  >
                    <button type="button" className="im" aria-label={`Bekijk ${naam} van dichtbij`} onClick={() => openCake({ id, size })}>
                      <img src={`/media/h-${id}.jpg`} alt={`IJstaart ${naam}`} loading="lazy" />
                    </button>
                    <h2>{naam}</h2>
                    <fieldset className="sz">
                      <legend className="vh">Aantal personen voor {naam}</legend>
                      {PERSONS.map((p) => (
                        <label key={p}>
                          <input type="radio" name={`s-${id}`} value={p} checked={size === p} onChange={() => setSizes((s) => ({ ...s, [id]: p }))} />
                          <span>
                            {p}
                            <i> pers.</i>
                          </span>
                        </label>
                      ))}
                    </fieldset>
                    <button className="btn" aria-label={`${naam} in mandje`}>
                      <span>In mandje</span>
                      <span className="e">{euro(settings.taartPrijzen[size])}</span>
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>
        <section className="wrap sec">
          <div className="band">
            <img src="/media/gregory.jpg" alt="Gregory vertelt over de kersttaarten" loading="lazy" />
            <div className="t">
              <h2>Met twaalf aan tafel?</h2>
              <p>Neem twee taarten voor 6 personen, of drie voor 4 personen. Zo heb je meer smaken op tafel, raadt Gregory aan.</p>
              <VidButton id="gregory" className="btn soft">
                Bekijk de video
              </VidButton>
            </div>
          </div>
        </section>
      </div>
      <div className="page wrap" data-in="zomer jaar">
        <div className="mid">
          <h1>De kerstwinkel is dicht</h1>
          <p className="lead">Vanaf half november kan je hier weer ijstaarten bestellen.</p>
          <Link className="btn" href="/">
            Naar de website
          </Link>
        </div>
      </div>
    </>
  );
}
