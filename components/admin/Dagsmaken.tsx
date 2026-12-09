"use client";
import { useRef, useState } from "react";
import { belgianToday, dm, sleutel } from "@/lib/data";
import { DAYS, type Dagsmaken } from "@/lib/settings";

const alleDagen = (j: number) => Array.from({ length: 62 }, (_, i) => new Date(j, 6, 1 + i));
const volledig = (f?: string[]) => !!f && f.length === 3 && f.every((x) => x.trim());
const SOORT = ["Roomijs", "Roomijs", "Sorbet"];

/* De smaken van de dag voor 1 juli tot en met 31 augustus: één PDF opladen, nakijken en aanvullen.
   Wat hier staat, gaat mee met de knop Bewaren onderaan. */
export function DagsmakenBeheer({ smaken, onChange }: { smaken: Dagsmaken; onChange: (s: Dagsmaken) => void }) {
  const eerste = Object.keys(smaken)[0];
  const [jaar, setJaar] = useState<number>(() => (eerste ? +eerste.slice(0, 4) : 0));
  const [twijfel, setTwijfel] = useState<Record<string, string>>({});
  const [melding, setMelding] = useState<{ tekst: string; fout?: boolean } | null>(null);
  const [bezig, setBezig] = useState(false);
  const [op, setOp] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const lijst = useRef<HTMLDivElement>(null);

  const meld = (tekst: string, fout = false) => setMelding({ tekst, fout });

  async function neem(f?: File | null) {
    if (!f) return;
    if (f.size > 25e6) return meld("Deze PDF is te groot. Hij mag hoogstens 25 MB zijn.", true);
    setBezig(true);
    meld("De PDF wordt gelezen…");
    try {
      const { leesPdf } = await import("@/lib/pdfSmaken");
      const r = await leesPdf(new Uint8Array(await f.arrayBuffer()), belgianToday());
      if (r.fout === "geen-tekst") return meld("In deze PDF zit geen tekst, alleen een afbeelding of scan. Bewaar het document opnieuw als PDF vanuit Word, Excel of Pages.", true);
      if (r.fout || !r.jaar) return meld("Er zijn geen datums gevonden tussen 1 juli en 31 augustus. Zet bij elke dag de datum, bijvoorbeeld: 1 juli.", true);
      const j = r.jaar;
      /* Dagen die niet in de PDF staan, houden de smaken die er voor dezelfde zomer al stonden. */
      const uit: Dagsmaken = {};
      const tw = { ...r.twijfel };
      for (const d of alleDagen(j)) {
        const k = sleutel(d);
        const nieuw = r.dagen[k];
        if (nieuw && nieuw.some(Boolean)) uit[k] = nieuw;
        else if (smaken[k]) {
          uit[k] = smaken[k];
          tw[k] = "Deze dag staat niet in de PDF. Dit zijn de smaken die al op de site stonden.";
        }
      }
      setJaar(j);
      setTwijfel(tw);
      onChange(uit);
      const g = Object.values(r.dagen).filter((x) => volledig(x)).length;
      meld(
        `${g} van de 62 dagen gelezen voor de zomer van ${j}.` +
          (g === 62 && !Object.keys(r.twijfel).length ? " Kijk ze na en klik op Bewaren." : " Kijk de aangeduide dagen na, je kan ze hier aanvullen. Klik daarna op Bewaren.")
      );
      setTimeout(() => lijst.current?.scrollIntoView({ block: "start", behavior: "smooth" }), 50);
    } catch (e: any) {
      console.warn(e);
      meld(
        e?.message === "net"
          ? "De PDF-lezer kon niet geladen worden. Kijk of je internet hebt en probeer opnieuw."
          : e?.name === "PasswordException"
            ? "Deze PDF is beveiligd met een wachtwoord. Bewaar hem zonder wachtwoord."
            : "Dit bestand kon niet gelezen worden. Is het een PDF?",
        true
      );
    } finally {
      setBezig(false);
      if (file.current) file.current.value = "";
    }
  }

  const zet = (k: string, i: number, v: string) => {
    const rij = [...(smaken[k] ?? ["", "", ""])] as [string, string, string];
    rij[i] = v;
    onChange({ ...smaken, [k]: rij });
  };

  const weken: Date[][] = [];
  if (jaar)
    for (const d of alleDagen(jaar)) {
      if (!weken.length || d.getDay() === 1) weken.push([]);
      weken[weken.length - 1].push(d);
    }
  const klaar = jaar ? alleDagen(jaar).filter((d) => volledig(smaken[sleutel(d)])).length : 0;
  const volgendeZomer = () => {
    const t = belgianToday();
    return t.getFullYear() + (t.getMonth() > 7 ? 1 : 0);
  };

  return (
    <div className="adm-pdf">
      <label
        className={`adm-drop${op ? " op" : ""}`}
        onDragEnter={(e) => (e.preventDefault(), setOp(true))}
        onDragOver={(e) => (e.preventDefault(), setOp(true))}
        onDragLeave={() => setOp(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOp(false);
          neem(e.dataTransfer.files[0]);
        }}
      >
        <input ref={file} type="file" accept="application/pdf,.pdf" disabled={bezig} onChange={(e) => neem(e.target.files?.[0])} />
        <b>{bezig ? "Bezig met lezen…" : "Kies de PDF van de zomer"}</b>
        <span>of sleep hem hierheen. De datum moet bij elke dag staan, met twee roomijssmaken en een sorbet.</span>
      </label>
      {melding && (
        <p role="status" className={melding.fout ? "adm-fout" : "adm-goed"}>
          {melding.tekst}
        </p>
      )}
      {!jaar && (
        <button type="button" className="btn soft adm-klein" onClick={() => setJaar(volgendeZomer())}>
          Of vul de smaken zelf in
        </button>
      )}

      {jaar > 0 && (
        <div ref={lijst} className="adm-zomer">
          <div className="adm-zomer-kop">
            <h3>Zomer {jaar}</h3>
            <span className="muted">{klaar} van de 62 dagen volledig. Een dag zonder drie smaken toont "De smaken volgen nog".</span>
            {Object.keys(smaken).length > 0 && (
              <button
                type="button"
                className="btn soft adm-klein"
                onClick={() => {
                  onChange({});
                  setTwijfel({});
                  setMelding(null);
                  setJaar(0);
                }}
              >
                Alles leegmaken
              </button>
            )}
          </div>
          {weken.map((W) => {
            const nakijken = W.some((d) => twijfel[sleutel(d)] || !volledig(smaken[sleutel(d)]));
            return (
              <details key={sleutel(W[0])} open={nakijken && Object.keys(twijfel).length > 0}>
                <summary>
                  {dm(W[0])} tot en met {dm(W[W.length - 1])}
                  {nakijken && <em>Nakijken</em>}
                </summary>
                {W.map((d) => {
                  const k = sleutel(d);
                  const f = smaken[k] ?? ["", "", ""];
                  const t = twijfel[k] || (volledig(f) ? "" : "Hier ontbreken nog smaken.");
                  return (
                    <fieldset key={k} className={t ? "let" : undefined}>
                      <legend>
                        {DAYS[(d.getDay() + 6) % 7]} {dm(d)}
                      </legend>
                      {f.map((x, i) => (
                        <input key={i} value={x} maxLength={60} placeholder={SOORT[i]} aria-label={`${dm(d)}, ${i < 2 ? `roomijs ${i + 1}` : "sorbet"}`} onChange={(e) => zet(k, i, e.target.value)} />
                      ))}
                      {t && <p>{t}</p>}
                    </fieldset>
                  );
                })}
              </details>
            );
          })}
        </div>
      )}
    </div>
  );
}
