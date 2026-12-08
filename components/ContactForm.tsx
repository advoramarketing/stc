"use client";
import { useRef, useState, useTransition } from "react";
import { meet } from "@/lib/pixel";
import { sendQuestion } from "@/app/contact/actions";
import { SITE } from "@/lib/data";

const ONDERWERPEN = ["Smaken en allergieën", "Kersttaarten", "Feest of grote bestelling", "Werken als jobstudent", "Iets anders"];

export function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; tekst: string } | null>(null);
  const [bezig, go] = useTransition();
  const msg = useRef<HTMLDivElement>(null);
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
        setStatus(null);
        go(async () => {
          let r: { ok: boolean; fout?: string };
          try {
            r = await sendQuestion({ naam: f.naam, mail: f.mail, tel: f.tel, onderwerp: f.onderwerp, vraag: f.vraag, website: f.website });
          } catch {
            r = { ok: false };
          }
          if (r.ok) {
            meet("Lead", { content_name: f.onderwerp || "Vraag", content_category: "Contactformulier" });
            form.reset();
          }
          setStatus(r.ok ? { ok: true, tekst: "Bedankt, je vraag is verstuurd. We antwoorden zo snel mogelijk." } : { ok: false, tekst: r.fout || `Er ging iets mis. Probeer het opnieuw of bel ons op ${SITE.tel}.` });
          requestAnimationFrame(() => msg.current?.scrollIntoView({ block: "nearest" }));
        });
      }}
    >
      <div className="duo">
        <div className="field">
          <label htmlFor="q-name">Naam</label>
          <input id="q-name" name="naam" autoComplete="name" maxLength={80} required />
        </div>
        <div className="field">
          <label htmlFor="q-mail">E-mail</label>
          <input id="q-mail" name="mail" type="email" autoComplete="email" maxLength={120} required />
        </div>
      </div>
      <div className="duo">
        <div className="field">
          <label htmlFor="q-tel">
            Telefoon <span>(niet verplicht)</span>
          </label>
          <input id="q-tel" name="tel" type="tel" autoComplete="tel" maxLength={30} />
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
        <textarea id="q-text" name="vraag" maxLength={3000} required />
      </div>
      {/* Valstrik voor robots: mensen zien dit veld niet. */}
      <div className="vh" aria-hidden="true">
        <label htmlFor="q-web">Laat dit veld leeg</label>
        <input id="q-web" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <button className="btn" disabled={bezig}>
          {bezig ? "Bezig met versturen" : "Vraag versturen"}
        </button>
      </div>
      <div ref={msg} role="status">
        {status && <p className="msg">{status.tekst}</p>}
      </div>
    </form>
  );
}
