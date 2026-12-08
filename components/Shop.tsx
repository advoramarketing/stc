"use client";
import { useState } from "react";
import Link from "next/link";
import { type Kind, PERSONS, euro } from "@/lib/settings";
import { useSite } from "./Providers";

const FILTERS: [Kind, string][] = [
  ["", "Alle taarten"],
  ["fruit", "Met fruit"],
  ["choc", "Met chocolade"],
  ["kar", "Karamel, koffie en noten"],
];

export function Shop() {
  const { add, openCake, openMand, settings } = useSite();
  const taarten = settings.taarten.filter((t) => t.actief);
  const [filter, setFilter] = useState<Kind>("");
  const [sizes, setSizes] = useState<Record<string, number>>({});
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
            <img className="sh-foto" src="/media/hero-kerst.jpg" alt="" />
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
            <img src="/media/gregory.jpg" alt="Gregory, die de kersttaarten maakt" loading="lazy" />
            <div className="t">
              <h2>Met twaalf aan tafel?</h2>
              <p>Neem twee taarten voor 6 personen, of drie voor 4 personen. Zo heb je meer smaken op tafel, raadt Gregory aan.</p>
            </div>
          </div>
        </section>
        <section className="wrap sec" aria-labelledby="woord-t">
          <div className="woord">
            <video controls playsInline preload="none" poster="/media/gregory-kersttaarten.jpg" aria-label="Video: Gregory vertelt over de kersttaarten">
              <source src="/media/gregory-kersttaarten.mp4" type="video/mp4" />
            </video>
            <div className="t">
              <h2 id="woord-t">Gregory aan het woord</h2>
              <p>Gregory is de derde generatie van St. Catherine. In één minuut vertelt hij hoe de kersttaarten gemaakt worden.</p>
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
