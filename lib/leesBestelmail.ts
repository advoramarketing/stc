import { MONTHS } from "./data";
import type { Bestelling } from "./orders";

/* Leest een bestelling terug uit de tekst van de mail aan de zaak, zoals app/bestelling/actions.ts die opmaakt:
   Nieuwe bestelling 261212-1234 / regels "2 x Vanille, 6 personen: € 84" / Totaal / Naam, Telefoon, E-mail, Afhalen op / Opmerking. */
const bedrag = (s: string) => +s.replace(/\./g, "").replace(",", ".");

export function leesBestelmail(tekst: string, geplaatst: string): Bestelling | null {
  const t = tekst.replace(/\r\n/g, "\n");
  const nummer = /Nieuwe bestelling (\d{6}-\d{4})/.exec(t)?.[1];
  if (!nummer) return null;
  const veld = (naam: string) => new RegExp(`^${naam}: (.*)$`, "m").exec(t)?.[1]?.trim() ?? "";

  const regels: Bestelling["regels"] = [];
  for (const m of t.matchAll(/^(\d+) x (.+), (\d+) personen: € ([\d.,]+)$/gm))
    regels.push({ tekst: `${m[1]} x ${m[2]}, ${m[3]} personen`, aantal: +m[1], taart: m[2], personen: +m[3], bedrag: bedrag(m[4]) });
  if (!regels.length) return null;
  const tot = /^Totaal: € ([\d.,]+)$/m.exec(t)?.[1];

  const wanneer = veld("Afhalen op");
  const d = new RegExp(`(\\d{1,2}) (${MONTHS.join("|")}) (\\d{4})`).exec(wanneer);
  if (!d) return null;
  const afhaal = `${d[3]}-${String(MONTHS.indexOf(d[2]) + 1).padStart(2, "0")}-${d[1].padStart(2, "0")}`;
  const uur = /rond (\d{1,2}:\d{2})/.exec(wanneer)?.[1] ?? "";

  const opm = /\n\nOpmerking:\n([\s\S]*?)\n\nAntwoord op deze mail/.exec(t)?.[1]?.trim() ?? "";

  return {
    nummer,
    geplaatst,
    afhaal,
    uur,
    naam: veld("Naam"),
    tel: veld("Telefoon"),
    mail: veld("E-mail"),
    regels,
    totaal: tot ? bedrag(tot) : regels.reduce((n, r) => n + r.bedrag, 0),
    opmerking: opm,
  };
}
