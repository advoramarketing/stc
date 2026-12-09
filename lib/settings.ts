/* Alles wat de zaak zelf aanpast in het beheerscherm (/admin). Dit bestand bevat de vorm,
   de beginwaarden en de controle van wat binnenkomt. Het mag ook in de browser geladen worden. */

export type Versie = "winter" | "zomer";
export type Kind = "" | "fruit" | "choc" | "kar";
export type Taart = { id: string; naam: string; kind: Kind; actief: boolean };
export type Prijs = { naam: string; prijs: number };
export type Settings = {
  /* winter: met kersttaarten en kerstwinkel. zomer: zonder, met de smaken van de week. */
  versie: Versie;
  /* prijs in euro per aantal personen */
  taartPrijzen: Record<number, number>;
  taarten: Taart[];
  roomijs: string[];
  sorbet: string[];
  /* maandag tot zondag: twee keer roomijs en één sorbet */
  week: [string, string, string][];
  prijzenIjs: Prijs[];
  prijzenExtra: Prijs[];
  prijsNota: string;
};

export const PERSONS = [4, 6, 8];
export const DAYS = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];

/* De taarten liggen vast (elke taart heeft haar eigen foto's). Naam en beschikbaarheid kan de zaak aanpassen. */
const TAARTEN: Taart[] = [
  { id: "vanille", naam: "Vanille", kind: "", actief: true },
  { id: "domino", naam: "Domino", kind: "choc", actief: true },
  { id: "chocolade", naam: "Vanille-chocolade", kind: "choc", actief: true },
  { id: "mokka", naam: "Vanille-mokka", kind: "kar", actief: true },
  { id: "praline", naam: "Vanille-praliné", kind: "kar", actief: true },
  { id: "speculoos", naam: "Vanille-speculoos", kind: "kar", actief: true },
  { id: "caramel", naam: "Vanille-salted caramel", kind: "kar", actief: true },
  { id: "aardbei", naam: "Vanille-aardbei", kind: "fruit", actief: true },
  { id: "bosvruchten", naam: "Vanille-yoghurt-bosvruchten", kind: "fruit", actief: true },
];

export const DEFAULTS: Settings = {
  versie: "winter",
  taartPrijzen: { 4: 29, 6: 42, 8: 56 },
  taarten: TAARTEN,
  roomijs: ["Vanille", "Domino", "Chocolade", "Mokka", "Speculoos", "Praliné", "Salted caramel", "Witte chocolade", "Pistache", "Yoghurt-bosvruchten", "Griekse yoghurt-passievrucht", "Kers", "Aardbei", "Banaan", "Meloen"],
  sorbet: ["Limoncello", "Framboos", "Donkere chocolade", "Mango"],
  /* Verzonnen voorbeeldsmaken tot de zaak ze invult. */
  week: [
    ["Cuberdon", "Oreo", "Tropical"],
    ["Stracciatella", "Hazelnoot", "Citroen"],
    ["Cookie dough", "Rijstpap", "Passievrucht"],
    ["Tiramisu", "Kokos", "Groene appel"],
    ["Malaga", "Amarena", "Bloedappelsien"],
    ["Advocaat", "Cheesecake", "Peer"],
    ["Munt-chocolade", "Nougat", "Watermeloen"],
  ],
  prijzenIjs: [
    { naam: "1 bol", prijs: 3 },
    { naam: "2 bollen", prijs: 5 },
    { naam: "Extra bol", prijs: 2 },
    { naam: "Halve liter", prijs: 9 },
    { naam: "Liter", prijs: 16 },
  ],
  prijzenExtra: [
    { naam: "Luikse wafel", prijs: 3.5 },
    { naam: "Discodip", prijs: 0.5 },
    { naam: "M&M’s of marshmallow", prijs: 1 },
    { naam: "Brésilienne of hagelslag", prijs: 1 },
    { naam: "Warme of frisse drank", prijs: 3 },
  ],
  prijsNota: "Prijzen van zomer 2025, nog te bevestigen.",
};

/* ---------- controle ---------- */
const txt = (v: unknown, max = 60) => (typeof v === "string" ? v : typeof v === "number" ? String(v) : "").replace(/\s+/g, " ").trim().slice(0, max);
/* Aanvaardt 3, "3", "3,50" en "€ 3.50". */
export const toNum = (v: unknown) => {
  const n = typeof v === "number" ? v : parseFloat(txt(v, 20).replace(/[^\d.,-]/g, "").replace(",", "."));
  return Number.isFinite(n) ? Math.round(Math.min(9999, Math.max(0, n)) * 100) / 100 : NaN;
};
const lijst = (v: unknown, max: number) => (Array.isArray(v) ? v.map((x) => txt(x)).filter(Boolean).slice(0, max) : null);
const prijzen = (v: unknown) =>
  Array.isArray(v)
    ? v
        .map((x) => ({ naam: txt(x?.naam), prijs: toNum(x?.prijs) }))
        .filter((x) => x.naam && !Number.isNaN(x.prijs))
        .slice(0, 30)
    : null;

/* Maakt van eender wat (opgeslagen gegevens of een formulier) geldige instellingen.
   Wat ontbreekt of niet klopt, valt terug op de beginwaarde. */
export function sanitize(input: unknown): Settings {
  const s = (input && typeof input === "object" ? input : {}) as Record<string, any>;
  const d = DEFAULTS;
  const taartPrijzen: Record<number, number> = {};
  for (const p of PERSONS) {
    const n = toNum(s.taartPrijzen?.[p]);
    taartPrijzen[p] = Number.isNaN(n) || n <= 0 ? d.taartPrijzen[p] : n;
  }
  const byId = new Map<string, any>(Array.isArray(s.taarten) ? s.taarten.map((t: any) => [t?.id, t]) : []);
  const week = d.week.map((dag, i) => dag.map((smaak, j) => txt(s.week?.[i]?.[j]) || (s.week ? "" : smaak)) as [string, string, string]);
  return {
    versie: s.versie === "zomer" ? "zomer" : s.versie === "winter" ? "winter" : d.versie,
    taartPrijzen,
    taarten: d.taarten.map((t) => {
      const x = byId.get(t.id);
      return { ...t, naam: txt(x?.naam) || t.naam, actief: x ? x.actief !== false : t.actief };
    }),
    roomijs: lijst(s.roomijs, 60) ?? d.roomijs,
    sorbet: lijst(s.sorbet, 60) ?? d.sorbet,
    week,
    prijzenIjs: prijzen(s.prijzenIjs) ?? d.prijzenIjs,
    prijzenExtra: prijzen(s.prijzenExtra) ?? d.prijzenExtra,
    prijsNota: typeof s.prijsNota === "string" ? txt(s.prijsNota, 160) : d.prijsNota,
  };
}

/* ---------- weergave ---------- */
/* € 3,00 voor de prijslijst, € 29 voor taarten (centen alleen als ze er zijn). */
export const euro = (n: number, vast = false) => `€ ${vast || !Number.isInteger(n) ? n.toFixed(2).replace(".", ",") : n}`;
export const cakeName = (s: Settings, id: string) => s.taarten.find((t) => t.id === id)?.naam ?? id;
