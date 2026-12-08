"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { bewaarKeuze, leesKeuze, magMeten, meet, paginaWeergave, startPixel, stopPixel } from "@/lib/pixel";

/* Vraagt toestemming voor de Meta Pixel en telt elke paginawissel.
   Beide knoppen zijn even groot en even zichtbaar, zoals de Belgische privacyregels vragen. */
export function MetaPixel() {
  const path = usePathname();
  const [vraag, setVraag] = useState(false);
  const eerste = useRef(true);

  useEffect(() => {
    if (!magMeten()) return;
    const k = leesKeuze();
    if (k === "ja") startPixel();
    else if (k !== "nee") setVraag(true);
    const open = () => setVraag(true);
    addEventListener("stc-meta-keuze", open);
    return () => removeEventListener("stc-meta-keuze", open);
  }, []);

  /* De eerste weergave telt startPixel(); daarna telt elke wissel van pagina. */
  useEffect(() => {
    if (eerste.current) {
      eerste.current = false;
      return;
    }
    paginaWeergave();
  }, [path]);

  /* De kerstwinkel zelf bekijken telt als ViewContent, zodat de campagne die stap apart toont. */
  const laatste = useRef("");
  useEffect(() => {
    if (laatste.current === path) return;
    laatste.current = path;
    if (path === "/kerstassortiment") meet("ViewContent", { content_name: "Kerstassortiment", content_category: "Kersttaarten", content_type: "product_group" });
  }, [path]);

  if (!vraag) return null;
  return (
    <div className="stc-tst" role="region" aria-label="Toestemming voor meten">
      <div>
        <p>
          Mogen we meten hoe je onze site gebruikt? Dan tonen we onze berichten op Facebook en Instagram vooral aan wie ze interesseren. Dat gebeurt met de Meta Pixel.
          Kies je nee, dan werkt de site gewoon. <Link href="/privacy">Meer uitleg</Link>
        </p>
        <div className="k">
          <button
            type="button"
            onClick={() => {
              bewaarKeuze("nee");
              stopPixel();
              setVraag(false);
            }}
          >
            Nee, liever niet
          </button>
          <button
            type="button"
            onClick={() => {
              bewaarKeuze("ja");
              setVraag(false);
              startPixel();
            }}
          >
            Dat mag
          </button>
        </div>
      </div>
    </div>
  );
}

/* Voor de link "Cookies" onderaan: toont de vraag opnieuw. */
export function CookiesLink({ label = "Cookies" }: { label?: string }) {
  return (
    <button
      type="button"
      className="linkbtn"
      onClick={() => {
        bewaarKeuze(null);
        dispatchEvent(new Event("stc-meta-keuze"));
      }}
    >
      {label}
    </button>
  );
}
