"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { afgehaald as zetAfgehaald, importeer } from "@/app/admin/actions";
import { MONTHS, belgianToday, sleutel } from "@/lib/data";
import type { Bestelling } from "@/lib/orders";
import { DAYS, euro } from "@/lib/settings";

const datum = (k: string) => {
  const d = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10));
  return `${DAYS[(d.getDay() + 6) % 7]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
const tijd = (iso: string) => {
  const d = new Date(iso);
  const dag = d.toLocaleDateString("nl-BE", { timeZone: "Europe/Brussels", weekday: "long", day: "numeric", month: "long" });
  const uur = d.toLocaleTimeString("nl-BE", { timeZone: "Europe/Brussels", hour: "2-digit", minute: "2-digit" });
  return `${dag} om ${uur}`;
};
const taarten = (l: Bestelling[]) => l.reduce((n, b) => n + b.regels.reduce((m, r) => m + r.aantal, 0), 0);

/* Wat er per afhaaldag klaar moet staan, opgeteld per taart en grootte. */
function KlaarZetten({ lijst }: { lijst: Bestelling[] }) {
  const som = new Map<string, number>();
  for (const b of lijst) for (const r of b.regels) som.set(`${r.taart}, ${r.personen} personen`, (som.get(`${r.taart}, ${r.personen} personen`) ?? 0) + r.aantal);
  return (
    <div className="bst-som">
      <b>Klaar te zetten</b>
      <ul>
        {[...som].sort((a, b) => a[0].localeCompare(b[0])).map(([t, n]) => (
          <li key={t}>
            <strong>{n} x</strong> {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Kaart({ b, metDag, onAf }: { b: Bestelling; metDag?: boolean; onAf: (v: boolean) => void }) {
  return (
    <article className={`bst${b.afgehaald ? " af" : ""}`}>
      <header>
        <strong>{b.naam}</strong>
        <span>{metDag ? `${datum(b.afhaal)}, ` : ""}{b.uur ? `rond ${b.uur}` : "geen uur gekozen"}</span>
        <label className="adm-vink">
          <input type="checkbox" checked={!!b.afgehaald} onChange={(e) => onAf(e.target.checked)} /> Afgehaald
        </label>
      </header>
      <ul>
        {b.regels.map((r, i) => (
          <li key={i}>
            <span>{r.tekst}</span>
            <span>{euro(r.bedrag, true)}</span>
          </li>
        ))}
        <li className="t">
          <span>Totaal</span>
          <span>{euro(b.totaal, true)}</span>
        </li>
      </ul>
      {b.opmerking && <p className="opm">{b.opmerking}</p>}
      <p className="muted">
        <a href={`tel:${b.tel.replace(/[^\d+]/g, "")}`}>{b.tel}</a> · <a href={`mailto:${b.mail}`}>{b.mail}</a>
        <br />
        Nummer {b.nummer}, besteld op {tijd(b.geplaatst)}
      </p>
    </article>
  );
}

export function Bestellingen({ start, fout }: { start: Bestelling[]; fout?: string }) {
  const [lijst, setLijst] = useState(start);
  /* Na Vernieuwen of ophalen komt er een nieuwe lijst van de server. */
  useEffect(() => setLijst(start), [start]);
  const [zicht, setZicht] = useState<"dag" | "nieuw">("dag");
  const [melding, setMelding] = useState("");
  const [laden, go] = useTransition();
  const [ophalen, setOphalen] = useState<{ bezig?: boolean; tekst?: string; fout?: boolean }>({});
  const router = useRouter();
  const vandaag = sleutel(belgianToday());

  const haalOud = async () => {
    setOphalen({ bezig: true, tekst: "Bezig met ophalen. Dat kan een minuutje duren…" });
    const r = await importeer();
    if (!r.ok) return setOphalen({ tekst: r.fout, fout: true });
    setOphalen({
      tekst:
        (r.gevonden ? `${r.gevonden} bestelmails gevonden in Resend, ${r.nieuw} ${r.nieuw === 1 ? "bestelling" : "bestellingen"} toegevoegd.` : "Er staan geen bestelmails in Resend.") +
        (r.onleesbaar ? ` ${r.onleesbaar} konden niet gelezen worden, die staan wel in de mailbox.` : ""),
    });
    go(() => router.refresh());
  };

  const af = (nummer: string, v: boolean) => {
    setLijst((l) => l.map((b) => (b.nummer === nummer ? { ...b, afgehaald: v } : b)));
    setMelding("");
    zetAfgehaald(nummer, v).then((ok) => {
      if (!ok) {
        setLijst((l) => l.map((b) => (b.nummer === nummer ? { ...b, afgehaald: !v } : b)));
        setMelding("Dat kon niet bewaard worden. Herlaad de pagina en probeer opnieuw.");
      }
    });
  };

  const dagen = new Map<string, Bestelling[]>();
  for (const b of [...lijst].sort((a, b) => a.afhaal.localeCompare(b.afhaal) || (a.uur || "99").localeCompare(b.uur || "99"))) {
    if (!dagen.has(b.afhaal)) dagen.set(b.afhaal, []);
    dagen.get(b.afhaal)!.push(b);
  }
  const komend = [...dagen].filter(([k]) => k >= vandaag);
  const voorbij = [...dagen].filter(([k]) => k < vandaag).reverse();
  const laatste = lijst[0];

  const dagBlok = ([k, l]: [string, Bestelling[]], open: boolean) => (
    <details key={k} open={open}>
      <summary>
        {k === vandaag ? "Vandaag, " : ""}
        {datum(k)}
        <em>
          {l.length} {l.length === 1 ? "bestelling" : "bestellingen"}, {taarten(l)} {taarten(l) === 1 ? "taart" : "taarten"}
        </em>
        {l.every((b) => b.afgehaald) && <i>alles afgehaald</i>}
      </summary>
      <KlaarZetten lijst={l} />
      {l.map((b) => (
        <Kaart key={b.nummer} b={b} onAf={(v) => af(b.nummer, v)} />
      ))}
    </details>
  );

  return (
    <section className="bst-lijst">
      <div className="adm-zomer-kop">
        <h2>Bestellingen</h2>
        <button type="button" className="btn soft adm-klein" disabled={laden} onClick={() => go(() => router.refresh())}>
          {laden ? "Bezig…" : "Vernieuwen"}
        </button>
      </div>
      <div className="bst-oud">
        <button type="button" className="btn soft adm-klein" disabled={ophalen.bezig} onClick={haalOud}>
          {ophalen.bezig ? "Bezig…" : "Oude bestellingen ophalen uit Resend"}
        </button>
        {ophalen.tekst && (
          <p role="status" className={ophalen.fout ? "adm-fout" : "adm-goed"}>
            {ophalen.tekst}
          </p>
        )}
      </div>
      {fout ? (
        <p className="adm-fout">{fout}</p>
      ) : !lijst.length ? (
        <p className="muted">Er zijn nog geen bestellingen. Elke nieuwe bestelling via de site komt hier vanzelf bij.</p>
      ) : (
        <>
          <p className="bst-laatste">
            Laatste bestelling: <b>{tijd(laatste.geplaatst)}</b>, door {laatste.naam}.
            <br />
            <span className="muted">
              {lijst.length} {lijst.length === 1 ? "bestelling" : "bestellingen"}, {taarten(lijst)} taarten, samen {euro(lijst.reduce((n, b) => n + b.totaal, 0), true)}.
            </span>
          </p>
          <div className="bst-zicht" role="group" aria-label="Toon de bestellingen">
            <button type="button" aria-pressed={zicht === "dag"} onClick={() => setZicht("dag")}>
              Per afhaaldag
            </button>
            <button type="button" aria-pressed={zicht === "nieuw"} onClick={() => setZicht("nieuw")}>
              Nieuwste eerst
            </button>
          </div>
          {melding && <p className="adm-fout" role="alert">{melding}</p>}
          {zicht === "dag" ? (
            <div className="adm-zomer">
              {komend.length ? komend.map((d, i) => dagBlok(d, i < 2)) : <p className="muted">Er staan geen afhalingen meer gepland.</p>}
              {voorbij.length > 0 && (
                <>
                  <h3>Al voorbij</h3>
                  {voorbij.map((d) => dagBlok(d, false))}
                </>
              )}
            </div>
          ) : (
            <div className="bst-nieuw">
              {lijst.map((b) => (
                <Kaart key={b.nummer} b={b} metDag onAf={(v) => af(b.nummer, v)} />
              ))}
            </div>
          )}
          <p className="muted">Bestellingen worden twee maanden na de afhaaldag vanzelf gewist. Ze staan ook altijd in de mailbox.</p>
        </>
      )}
    </section>
  );
}
