"use client";
import { SEIZOENEN, SEIZOEN_NAAM } from "@/lib/settings";
import { useSite } from "./Providers";

/* Een balk onderaan wanneer de zaak een seizoen bekijkt via het beheer (?voorbeeld=...).
   Alleen in dit tabblad; bezoekers zien gewoon het echte seizoen. */
export function Voorbeeld() {
  const { voorbeeld, zetVoorbeeld } = useSite();
  if (!voorbeeld) return null;
  return (
    <div className="vb" role="region" aria-label="Voorbeeld van een seizoen">
      <span>
        Voorbeeld: <b>{SEIZOEN_NAAM[voorbeeld]}</b>. Bezoekers zien dit niet.
      </span>
      <div>
        {SEIZOENEN.map((s) => (
          <button key={s} type="button" aria-pressed={voorbeeld === s} onClick={() => zetVoorbeeld(s)}>
            {SEIZOEN_NAAM[s]}
          </button>
        ))}
        <button
          type="button"
          className="x"
          onClick={() => {
            zetVoorbeeld(null);
            if (location.search.includes("voorbeeld")) location.replace(location.pathname);
          }}
        >
          Sluit voorbeeld
        </button>
      </div>
    </div>
  );
}
