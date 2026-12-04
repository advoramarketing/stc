"use client";
import { useRef, useState } from "react";
import { VIDS, poster, vid } from "@/lib/data";
import { Icon } from "./Icon";
import { useSite } from "./Providers";
import { Teaser } from "./Teaser";

/* De bioscoop: kies een video, ze komt in het grote scherm. */
export function Cine() {
  const { openVid, calm } = useSite();
  const [id, setId] = useState("ontstaan");
  const scherm = useRef<HTMLButtonElement>(null);
  const v = vid(id);
  return (
    <section className="cine">
      <div className="wrap">
        <button ref={scherm} className="scherm" type="button" aria-label="Speel de video" onClick={() => openVid(id)}>
          <img src={poster(id)} alt="" />
          <Teaser id={id} />
          <span className="pb">
            <Icon name="play" />
          </span>
        </button>
        <div className="r">
          <h2>De familie vertelt</h2>
          <div className="nu" aria-live="polite">
            <h3>{v.titel}</h3>
            <p>{v.tekst}</p>
            <button className="btn white play" type="button" onClick={() => openVid(id)}>
              <Icon name="play" />
              <span>{v.duur ? `Bekijk, ${v.duur}` : "Bekijk"}</span>
            </button>
          </div>
          <ol aria-label="Kies een video">
            {VIDS.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  aria-pressed={x.id === id}
                  onClick={() => {
                    setId(x.id);
                    if (innerWidth < 901) scherm.current?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
                  }}
                >
                  <span>
                    <img src={poster(x.id)} alt="" loading="lazy" />
                  </span>
                  {x.titel}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
