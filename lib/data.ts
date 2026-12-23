/* Vaste gegevens van de zaak. Prijzen, smaken en de versie van de site
   komen uit het beheerscherm: zie lib/settings.ts. */

export const SITE = {
  naam: "St. Catherine",
  straat: "Albert I laan 185",
  gemeente: "8620 Nieuwpoort",
  tel: "0471 94 38 58",
  telLink: "tel:+32471943858",
  mail: "info@st-catherine.be",
  btw: "BE 0477.170.219",
  facebook: "https://www.facebook.com/stcnieuwpoort/",
  instagram: "https://www.instagram.com/st.catherine_nieuwpoort/",
  route: "https://www.google.com/maps/search/?api=1&query=St-Catherine+Albert+I+laan+185+Nieuwpoort",
};

/* Volgorde van de taarten in de strook op de homepagina. */
export const STRIP = ["speculoos", "mokka", "bosvruchten", "domino", "caramel", "aardbei", "chocolade", "praline", "vanille"];

/* ---------- datum ---------- */
import { DAYS, type Dagsmaken, seizoenOp } from "./settings";
export const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

/* Altijd de datum in België, ook als de bezoeker in een andere tijdzone zit. */
export function belgianToday(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(now)
      .map((x) => [x.type, +x.value])
  );
  return new Date(p.year, p.month - 1, p.day);
}
/* "2027-07-01" */
export const sleutel = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* De week van maandag tot zondag rond een dag: alleen dagen in juli en augustus, of dagen waarvoor er toch smaken zijn. */
export function weekOf(today: Date, smaken: Dagsmaken) {
  const i = (today.getDay() + 6) % 7;
  return DAYS.map((name, k) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i + k);
    return { name, date, state: (k < i ? "past" : k === i ? "now" : "next") as "past" | "now" | "next", f: smaken[sleutel(date)] ?? null };
  }).filter((d) => d.f || seizoenOp(d.date) === "zomer");
}
/* Voor een voorbeeld buiten de zomer: een dag in de zomer waarvoor smaken zijn opgeladen, anders 7 juli van de volgende zomer. */
export function zomerdag(today: Date, smaken: Dagsmaken) {
  if (seizoenOp(today) === "zomer") return today;
  const k = Object.keys(smaken)[0];
  if (k) return new Date(+k.slice(0, 4), 6, 7);
  return new Date(today.getFullYear() + (today.getMonth() > 7 ? 1 : 0), 6, 7);
}
export const dm = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

/* Afhalen van bestellingen. */
/** Kiesbare afhaaluren: elk half uur van 9:00 tot 17:00. */
export const UREN = Array.from({ length: 17 }, (_, i) => `${9 + (i >> 1)}:${i % 2 ? "30" : "00"}`);
export const AFHAAL_UREN = "tussen 9:00 en 17:00";
/** Dagen waarop niet afgehaald kan worden: 25 december en 1 januari. Verwacht "jjjj-mm-dd". */
export const geenAfhaling = (iso: string) => /-(12-25|01-01)$/.test(iso);
export const GEEN_AFHALING = "Op 25 december en 1 januari kun je niet afhalen. Kies een andere dag.";
/** Winterpauze: geen afhaling van 1 januari tot de heropening (laatste gesloten dag incl.). Verwacht "jjjj-mm-dd". */
export const WINTERPAUZE = { van: "2027-01-01", tot: "2027-02-07" };
export const inWinterpauze = (iso: string) => iso >= WINTERPAUZE.van && iso <= WINTERPAUZE.tot;
export const WINTER = `Van 1 januari tot de krokusvakantie zijn we gesloten. Wil je nog een taart voor oudejaar? Bel ons op ${SITE.tel}.`;
/** Online bestellen kan ten vroegste voor morgen: voor vandaag enkel telefonisch. */
export const eersteAfhaaldag = (today: Date) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
export const TE_KORT = `Voor afhalen vandaag kun je niet online bestellen. Bel ons op ${SITE.tel}, dan kijken we wat er nog beschikbaar is.`;
/** Afhalen op 24 en 31 december: de dag ervoor kan niet meer online, enkel telefonisch. Verwacht "jjjj-mm-dd". */
export const enkelTelefonisch = (iso: string, today: Date) => {
  const m = /^(\d{4})-12-(24|31)$/.exec(iso);
  return !!m && +new Date(+m[1], 11, +m[2]) < +new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2);
};
export const TELEFONISCH = `Voor afhalen op 24 of 31 december kun je de dag ervoor niet meer online bestellen. Bel ons op ${SITE.tel}, dan kijken we wat er nog beschikbaar is.`;
