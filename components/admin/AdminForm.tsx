"use client";
import { useEffect, useState, useTransition } from "react";
import { logout, save } from "@/app/admin/actions";
import { PERSONS, SEIZOENEN, SEIZOEN_NAAM, type Settings, type Versie, seizoenOp, toNum } from "@/lib/settings";
import { belgianToday } from "@/lib/data";
import { DagsmakenBeheer } from "./Dagsmaken";

/* In het formulier zijn prijzen tekst, zodat je vrij kan typen ("3,5"). Bij het opslaan worden het getallen. */
type Rij = { naam: string; prijs: string };
type Draft = Omit<Settings, "taartPrijzen" | "prijzenIjs" | "prijzenExtra" | "roomijs" | "sorbet"> & {
  taartPrijzen: Record<number, string>;
  prijzenIjs: Rij[];
  prijzenExtra: Rij[];
  roomijs: string;
  sorbet: string;
};
const komma = (n: number) => String(n).replace(".", ",");
const toDraft = (s: Settings): Draft => ({
  ...s,
  taartPrijzen: Object.fromEntries(PERSONS.map((p) => [p, komma(s.taartPrijzen[p])])),
  prijzenIjs: s.prijzenIjs.map((r) => ({ naam: r.naam, prijs: komma(r.prijs) })),
  prijzenExtra: s.prijzenExtra.map((r) => ({ naam: r.naam, prijs: komma(r.prijs) })),
  roomijs: s.roomijs.join("\n"),
  sorbet: s.sorbet.join("\n"),
});
const regels = (t: string) => t.split("\n").map((x) => x.trim()).filter(Boolean);

const VERSIES: { id: Versie; titel: string; tekst: string }[] = [
  { id: "auto", titel: "Automatisch", tekst: "De site kiest zelf volgens de datum. Kerst van 15 november tot en met 31 december, zomer in juli en augustus, de rest van het jaar daartussen." },
  { id: "kerst", titel: "Kerst", tekst: "Met de kerstwinkel. Bezoekers kunnen kersttaarten bestellen." },
  { id: "zomer", titel: "Zomer", tekst: "Met de smaken van de dag en de zomeruren vooraan. De kersttaarten staan er alleen als uitleg." },
  { id: "jaar", titel: "Rest van het jaar", tekst: "Met de vaste smaken en prijzen. De kersttaarten staan er alleen als uitleg." },
];

function Prijslijst({ titel, rijen, onChange }: { titel: string; rijen: Rij[]; onChange: (r: Rij[]) => void }) {
  const zet = (i: number, v: Partial<Rij>) => onChange(rijen.map((r, k) => (k === i ? { ...r, ...v } : r)));
  return (
    <div className="adm-lijst">
      <h3>{titel}</h3>
      {rijen.map((r, i) => (
        <div className="adm-rij" key={i}>
          <input aria-label={`Naam, rij ${i + 1}`} value={r.naam} maxLength={60} onChange={(e) => zet(i, { naam: e.target.value })} />
          <span className="adm-euro">
            <input aria-label={`Prijs van ${r.naam || `rij ${i + 1}`}`} inputMode="decimal" value={r.prijs} aria-invalid={Number.isNaN(toNum(r.prijs))} onChange={(e) => zet(i, { prijs: e.target.value })} />
          </span>
          <button type="button" className="adm-x" aria-label={`Verwijder ${r.naam || `rij ${i + 1}`}`} onClick={() => onChange(rijen.filter((_, k) => k !== i))}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="btn soft adm-klein" onClick={() => onChange([...rijen, { naam: "", prijs: "" }])}>
        Rij toevoegen
      </button>
    </div>
  );
}

export function AdminForm({ start, opslag, bestellingen }: { start: Settings; opslag: string; bestellingen?: React.ReactNode }) {
  const [d, setD] = useState<Draft>(() => toDraft(start));
  const [nu, setNu] = useState<string>("");
  useEffect(() => setNu(SEIZOEN_NAAM[seizoenOp(belgianToday())]), []);
  const [vuil, setVuil] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; tekst: string } | null>(null);
  const [bezig, go] = useTransition();
  const zet = (v: Partial<Draft>) => {
    setD((x) => ({ ...x, ...v }));
    setVuil(true);
    setStatus(null);
  };
  /* Waarschuw bij het verlaten met onbewaarde wijzigingen. */
  useEffect(() => {
    if (!vuil) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stop);
    return () => removeEventListener("beforeunload", stop);
  }, [vuil]);

  const foutePrijs =
    PERSONS.some((p) => !(toNum(d.taartPrijzen[p]) > 0)) || [...d.prijzenIjs, ...d.prijzenExtra].some((r) => r.naam.trim() && Number.isNaN(toNum(r.prijs)));

  const bewaar = () =>
    go(async () => {
      const r = await save({ ...d, roomijs: regels(d.roomijs), sorbet: regels(d.sorbet) });
      if (r.ok) setVuil(false);
      setStatus(r.ok ? { ok: true, tekst: "Bewaard. De site is bijgewerkt." } : { ok: false, tekst: r.fout || "Opslaan is mislukt." });
    });

  return (
    <form
      className="adm"
      onSubmit={(e) => {
        e.preventDefault();
        if (!foutePrijs) bewaar();
      }}
    >
      <header className="adm-kop">
        <i className="logo" />
        <span>Beheer</span>
        <a href="/" target="_blank" rel="noopener">
          Bekijk de site
        </a>
        <button type="button" className="btn soft adm-klein" onClick={() => logout()}>
          Uitloggen
        </button>
      </header>

      {opslag === "geen" && (
        <p className="adm-fout" role="alert">
          Er is nog geen database gekoppeld, dus opslaan lukt nog niet. Voeg in Vercel onder Storage een Upstash Redis-database toe.
        </p>
      )}

      {bestellingen}

      <section>
        <h2>Seizoen van de site</h2>
        <div className="adm-versie" role="radiogroup" aria-label="Seizoen van de site">
          {VERSIES.map((v) => (
            <label key={v.id}>
              <input type="radio" name="versie" checked={d.versie === v.id} onChange={() => zet({ versie: v.id })} />
              <strong>{v.titel}</strong>
              <span>
                {v.tekst}
                {v.id === "auto" && nu && ` Nu is dat: ${nu}.`}
              </span>
            </label>
          ))}
        </div>
        <div className="adm-bekijk">
          <span>Bekijk hoe de site eruitziet in:</span>
          {SEIZOENEN.map((s) => (
            <a key={s} className="btn soft adm-klein" href={`/?voorbeeld=${s}`} target="_blank" rel="noopener">
              {SEIZOEN_NAAM[s]}
            </a>
          ))}
        </div>
        <p className="muted">Zo&apos;n voorbeeld zie alleen jij, in dat tabblad. Bestellen kan in een voorbeeld niet buiten het kerstseizoen.</p>
      </section>

      <section>
        <h2>Kersttaarten</h2>
        <p className="muted">Te koop in het kerstseizoen. In de andere seizoenen staan ze op de site als uitleg, zonder prijzen.</p>
        <h3>Prijs per taart</h3>
        <div className="adm-drie">
          {PERSONS.map((p) => (
            <div className="field" key={p}>
              <label htmlFor={`a-tp-${p}`}>{p} personen</label>
              <span className="adm-euro">
                <input id={`a-tp-${p}`} inputMode="decimal" value={d.taartPrijzen[p]} aria-invalid={!(toNum(d.taartPrijzen[p]) > 0)} onChange={(e) => zet({ taartPrijzen: { ...d.taartPrijzen, [p]: e.target.value } })} />
              </span>
            </div>
          ))}
        </div>
        <h3>Taarten</h3>
        <p className="muted">Pas de naam aan, of vink een taart uit als ze niet te koop is.</p>
        {d.taarten.map((t, i) => (
          <div className="adm-rij adm-taart" key={t.id}>
            <img src={`/media/h-${t.id}.jpg`} alt="" />
            <input aria-label={`Naam van taart ${i + 1}`} value={t.naam} maxLength={60} onChange={(e) => zet({ taarten: d.taarten.map((x) => (x.id === t.id ? { ...x, naam: e.target.value } : x)) })} />
            <label className="adm-vink">
              <input type="checkbox" checked={t.actief} onChange={(e) => zet({ taarten: d.taarten.map((x) => (x.id === t.id ? { ...x, actief: e.target.checked } : x)) })} />
              Te koop
            </label>
          </div>
        ))}
      </section>

      <section>
        <h2>Vaste smaken</h2>
        <p className="muted">Eén smaak per lijn. Deze staan altijd op de pagina IJs en prijzen.</p>
        <div className="duo">
          <div className="field">
            <label htmlFor="a-room">Roomijs</label>
            <textarea id="a-room" rows={12} value={d.roomijs} onChange={(e) => zet({ roomijs: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="a-sorb">Sorbet, zonder lactose</label>
            <textarea id="a-sorb" rows={12} value={d.sorbet} onChange={(e) => zet({ sorbet: e.target.value })} />
          </div>
        </div>
      </section>

      <section>
        <h2>Smaken van de dag in de zomer</h2>
        <p className="muted">
          Laad één PDF op met de drie smaken voor elke dag van 1 juli tot en met 31 augustus. Kijk ze na en klik op Bewaren. In de zomer toont de site daarna elke dag vanzelf de smaken van
          vandaag en de hele week.
        </p>
        <DagsmakenBeheer smaken={d.smaken} onChange={(smaken) => zet({ smaken })} />
      </section>

      <section>
        <h2>Prijzen</h2>
        <div className="duo">
          <Prijslijst titel="IJs" rijen={d.prijzenIjs} onChange={(r) => zet({ prijzenIjs: r })} />
          <Prijslijst titel="Wafels en extra’s" rijen={d.prijzenExtra} onChange={(r) => zet({ prijzenExtra: r })} />
        </div>
        <div className="field">
          <label htmlFor="a-nota">
            Nota onder de prijzen <span>(mag leeg)</span>
          </label>
          <input id="a-nota" value={d.prijsNota} maxLength={160} onChange={(e) => zet({ prijsNota: e.target.value })} />
        </div>
      </section>

      <div className="adm-bar">
        <p role="status" className={status && !status.ok ? "adm-fout" : undefined}>
          {foutePrijs ? "Vul bij elke prijs een getal in." : status ? status.tekst : vuil ? "Je hebt wijzigingen die nog niet bewaard zijn." : ""}
        </p>
        <button className="btn" disabled={bezig || !vuil || foutePrijs}>
          {bezig ? "Bezig met bewaren" : "Bewaren"}
        </button>
      </div>
    </form>
  );
}
