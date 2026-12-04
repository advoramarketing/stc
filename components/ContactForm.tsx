"use client";
import { useRef, useState } from "react";
import { type Mail, MailPreview } from "./MailPreview";

const ONDERWERPEN = ["Smaken en allergieën", "Kersttaarten", "Feest of grote bestelling", "Werken als jobstudent", "Iets anders"];

export function ContactForm() {
  const [mail, setMail] = useState<Mail | null>(null);
  const msg = useRef<HTMLDivElement>(null);
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        const v = (k: string) => (f[k] || "").trim();
        setMail({
          van: v("mail"),
          onderwerp: `${v("onderwerp")}, vraag van ${v("naam")}`,
          tekst: `${v("vraag")}\n\nNaam: ${v("naam")}` + (v("tel") ? `\nGsm: ${v("tel")}` : ""),
        });
        requestAnimationFrame(() => msg.current?.scrollIntoView({ block: "nearest" }));
      }}
    >
      <div className="duo">
        <div className="field">
          <label htmlFor="q-name">Naam</label>
          <input id="q-name" name="naam" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor="q-mail">E-mail</label>
          <input id="q-mail" name="mail" type="email" autoComplete="email" required />
        </div>
      </div>
      <div className="duo">
        <div className="field">
          <label htmlFor="q-tel">
            Telefoon <span>(niet verplicht)</span>
          </label>
          <input id="q-tel" name="tel" type="tel" autoComplete="tel" />
        </div>
        <div className="field">
          <label htmlFor="q-sub">Onderwerp</label>
          <select id="q-sub" name="onderwerp">
            {ONDERWERPEN.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="q-text">Je vraag</label>
        <textarea id="q-text" name="vraag" required />
      </div>
      <div>
        <button className="btn">Vraag versturen</button>
      </div>
      <div ref={msg} role="status" hidden={!mail}>
        {mail && (
          <>
            <p style={{ margin: "6px 0 16px" }}>Dit is een voorbeeld, er is niets verstuurd. Op de echte site krijgt de zaak deze mail.</p>
            <MailPreview mail={mail} />
          </>
        )}
      </div>
    </form>
  );
}
