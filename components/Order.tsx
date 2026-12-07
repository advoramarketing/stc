"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { belgianToday } from "@/lib/data";
import { cakeName, euro } from "@/lib/settings";
import { CartLines } from "./Dialogs";
import { type Mail, MailPreview } from "./MailPreview";
import { cartCount, split, useSite } from "./Providers";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function Order() {
  const { cart, clear, settings, total } = useSite();
  const [mail, setMail] = useState<Mail | null>(null);
  const [min, setMin] = useState("");
  const done = useRef<HTMLHeadingElement>(null);
  const n = cartCount(cart);
  useEffect(() => setMin(iso(belgianToday())), []);
  /* Wie opnieuw een taart kiest, begint aan een nieuwe bestelling. */
  useEffect(() => {
    if (n) setMail(null);
  }, [n]);
  useEffect(() => {
    if (mail) {
      scrollTo(0, 0);
      done.current?.focus({ preventScroll: true });
    }
  }, [mail]);

  if (mail)
    return (
      <div>
        <div className="mid">
          <h1 ref={done} tabIndex={-1} style={{ outline: "none" }}>
            Je bestelling is klaar
          </h1>
          <p className="lead">Dit is een voorbeeld, er is niets verstuurd. Op de echte site krijgt de zaak deze mail, en de klant een kopie.</p>
        </div>
        <MailPreview mail={mail} />
        <div className="more">
          <Link className="btn" href="/kerstassortiment">
            Terug naar de taarten
          </Link>
        </div>
      </div>
    );
  if (!n)
    return (
      <div className="mid">
        <h1>Je mandje is leeg</h1>
        <p className="lead">Kies eerst een taart.</p>
        <Link className="btn" href="/kerstassortiment">
          Naar de taarten
        </Link>
      </div>
    );
  return (
    <div>
      <div className="intro">
        <h1>Je gegevens</h1>
        <p className="lead">Vul in wie de taarten afhaalt, en wanneer.</p>
      </div>
      <div className="cols">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
            const v = (k: string) => (f[k] || "").trim();
            const dag = v("dag").split("-").reverse().join("/");
            const regels = Object.entries(cart).map(([k, q]) => {
              const [id, p] = split(k);
              return `${q} x ${cakeName(settings, id)}, ${p} personen: ${euro(q * settings.taartPrijzen[+p])}`;
            });
            setMail({
              van: v("mail"),
              onderwerp: `Kerstbestelling van ${v("naam")}, afhalen op ${dag}`,
              tekst: regels.join("\n") + `\nTotaal: ${euro(total)}\n\nNaam: ${v("naam")}\nGsm: ${v("tel")}\nE-mail: ${v("mail")}\nAfhalen op: ${dag}` + (v("opmerking") ? `\nOpmerking: ${v("opmerking")}` : ""),
            });
            clear();
          }}
        >
          <div className="duo">
            <div className="field">
              <label htmlFor="o-name">Naam</label>
              <input id="o-name" name="naam" autoComplete="name" required />
            </div>
            <div className="field">
              <label htmlFor="o-tel">Telefoon</label>
              <input id="o-tel" name="tel" type="tel" autoComplete="tel" required />
            </div>
          </div>
          <div className="duo">
            <div className="field">
              <label htmlFor="o-mail">E-mail</label>
              <input id="o-mail" name="mail" type="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="o-date">Afhaaldag</label>
              <input id="o-date" name="dag" type="date" min={min} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="o-note">
              Opmerking <span>(niet verplicht)</span>
            </label>
            <textarea id="o-note" name="opmerking" style={{ minHeight: 90 }} />
          </div>
          <div className="row">
            <button className="btn">Bestelling plaatsen</button>
          </div>
        </form>
        <div className="panel">
          <h2>Je mandje</h2>
          <CartLines />
          <div className="total">
            <span>Totaal</span>
            <span className="tot">{euro(total)}</span>
          </div>
          <Link className="lnk" href="/kerstassortiment">
            Nog een taart kiezen
          </Link>
        </div>
      </div>
    </div>
  );
}
