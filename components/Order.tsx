"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { type OrderResult, placeOrder } from "@/app/bestelling/actions";
import { AFHAAL_UREN, DICHT, GEEN_AFHALING, SITE, TE_KORT, UREN, WINTER, belgianToday, eersteAfhaaldag, geenAfhaling, inWinterpauze, onlineDicht } from "@/lib/data";
import { euro } from "@/lib/settings";
import { CartLines } from "./Dialogs";
import { cartCount, split, useSite } from "./Providers";
import { meet } from "@/lib/pixel";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
type Klaar = Extract<OrderResult, { ok: true }> & { mail: string };

export function Order() {
  const { cart, clear, total } = useSite();
  const [klaar, setKlaar] = useState<Klaar | null>(null);
  const [fout, setFout] = useState("");
  const [bezig, go] = useTransition();
  const [min, setMin] = useState("");
  const [dagInfo, setDagInfo] = useState(false);
  const done = useRef<HTMLHeadingElement>(null);
  const n = cartCount(cart);
  const [dicht, setDicht] = useState(false);
  useEffect(() => {
    setMin(iso(eersteAfhaaldag(belgianToday())));
    setDicht(onlineDicht(belgianToday()));
  }, []);
  /* Naar het bestelformulier met iets in het mandje: één keer InitiateCheckout. */
  const gemeten = useRef(false);
  useEffect(() => {
    if (n && !gemeten.current) {
      gemeten.current = true;
      meet("InitiateCheckout", { value: total, currency: "EUR", num_items: n, content_type: "product", content_ids: Object.keys(cart).map((k) => split(k)[0]) });
    }
  }, [n, total, cart]);
  /* Wie opnieuw een taart kiest, begint aan een nieuwe bestelling. */
  useEffect(() => {
    if (n) setKlaar(null);
  }, [n]);
  useEffect(() => {
    if (klaar) {
      scrollTo(0, 0);
      done.current?.focus({ preventScroll: true });
    }
  }, [klaar]);

  if (klaar)
    return (
      <div>
        <div className="mid">
          <h1 ref={done} tabIndex={-1} style={{ outline: "none" }}>
            Bedankt, je bestelling is binnen
          </h1>
          <p className="lead">
            {klaar.kopie
              ? `We hebben een bevestiging gestuurd naar ${klaar.mail}. Niets ontvangen? Kijk ook even bij ongewenste mail.`
              : `We hebben je bestelling goed ontvangen, maar de bevestiging naar ${klaar.mail} kon niet verstuurd worden. Noteer je bestelnummer.`}
          </p>
        </div>
        <div className="mail">
          <dl>
            <dt>Bestelnummer</dt>
            <dd>{klaar.nummer}</dd>
            <dt>Afhalen op</dt>
            <dd>
              {klaar.dag}, {klaar.uur ? `rond ${klaar.uur}` : AFHAAL_UREN}
            </dd>
            <dt>Waar</dt>
            <dd>
              {SITE.straat}, {SITE.gemeente}
            </dd>
            <dt>Betalen</dt>
            <dd>Bij het afhalen, in de zaak</dd>
          </dl>
          <p>{[...klaar.regels.map(([a, b]) => `${a}: ${b}`), `Totaal: ${klaar.totaal}`].join("\n")}</p>
        </div>
        <div className="more">
          <Link className="btn" href="/">
            Naar de website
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
  if (dicht)
    return (
      <div className="mid">
        <h1>Vandaag enkel telefonisch</h1>
        <p className="lead">{DICHT} Je mandje blijft bewaard.</p>
      </div>
    );
  return (
    <div>
      <div className="intro">
        <h1>Je gegevens</h1>
        <p className="lead">Vul in wie de taarten afhaalt, en wanneer. Afhalen kan {AFHAAL_UREN}, niet op 25 december en 1 januari. Online bestellen kan ten vroegste voor morgen. Voor vandaag bel je ons op {SITE.tel}, dan kijken we wat er nog beschikbaar is. Je krijgt een bevestiging per mail.</p>
      </div>
      <div className="cols">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
            setFout("");
            go(async () => {
              let r: OrderResult;
              try {
                r = await placeOrder({ naam: f.naam, tel: f.tel, mail: f.mail, dag: f.dag, uur: f.uur, opmerking: f.opmerking, website: f.website, cart });
              } catch {
                r = { ok: false, fout: `Er ging iets mis met de verbinding. Probeer het opnieuw of bel ons op ${SITE.tel}.` };
              }
              if (r.ok) {
                /* Betalen gebeurt bij het afhalen: "Purchase" betekent hier "bestelling geplaatst". */
                if (r.nummer)
                  meet(
                    "Purchase",
                    { value: total, currency: "EUR", num_items: n, content_type: "product", content_ids: Object.keys(cart).map((k) => split(k)[0]), contents: Object.entries(cart).map(([k, q]) => ({ id: split(k)[0], quantity: q })) },
                    `bestelling-${r.nummer}`
                  );
                setKlaar({ ...r, mail: f.mail.trim() });
                clear();
              } else setFout(r.fout);
            });
          }}
        >
          <div className="duo">
            <div className="field">
              <label htmlFor="o-name">Naam</label>
              <input id="o-name" name="naam" autoComplete="name" maxLength={80} required />
            </div>
            <div className="field">
              <label htmlFor="o-tel">Telefoon</label>
              <input id="o-tel" name="tel" type="tel" autoComplete="tel" maxLength={30} required />
            </div>
          </div>
          <div className="field">
            <label htmlFor="o-mail">E-mail</label>
            <input id="o-mail" name="mail" type="email" autoComplete="email" maxLength={120} required />
          </div>
          <div className="duo">
            <div className="field">
              <label htmlFor="o-date">Afhaaldag</label>
              <input id="o-date" name="dag" type="date" min={min} required aria-describedby="o-date-info" onFocus={() => setDagInfo(true)} onClick={() => setDagInfo(true)} onChange={(e) => e.currentTarget.setCustomValidity(geenAfhaling(e.currentTarget.value) ? GEEN_AFHALING : inWinterpauze(e.currentTarget.value) ? WINTER : min && e.currentTarget.value && e.currentTarget.value < min ? TE_KORT : "")} />
            </div>
            <div className="field">
              <label htmlFor="o-uur">
                Rond welk uur <span>(niet verplicht)</span>
              </label>
              <select id="o-uur" name="uur" defaultValue="">
                <option value="">Weet ik nog niet</option>
                {UREN.map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
          <p id="o-date-info" className="daginfo" aria-live="polite" hidden={!dagInfo}>
            Bedankt voor je enthousiasme! Online kun je ten vroegste bestellen om morgen af te halen. Wil je vandaag nog een taart? Bel ons op {SITE.tel}, dan kijken we wat er nog beschikbaar is.
          </p>
          <div className="field">
            <label htmlFor="o-note">
              Opmerking <span>(niet verplicht)</span>
            </label>
            <textarea id="o-note" name="opmerking" maxLength={600} style={{ minHeight: 90 }} />
          </div>
          {/* Valstrik voor robots: mensen zien dit veld niet. */}
          <div className="vh" aria-hidden="true">
            <label htmlFor="o-web">Laat dit veld leeg</label>
            <input id="o-web" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          {fout && (
            <p className="msg" role="alert">
              {fout}
            </p>
          )}
          <div className="row">
            <button className="btn" disabled={bezig}>
              {bezig ? "Bezig met versturen" : "Bestelling plaatsen"}
            </button>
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
