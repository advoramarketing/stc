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
import { DAYS } from "./settings";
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
/* De week van maandag tot zondag rond vandaag, zonder de dagen die de zaak leeg liet. */
export function weekOf(today: Date, week: [string, string, string][]) {
  const i = (today.getDay() + 6) % 7;
  return DAYS.map((name, k) => ({
    name,
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - i + k),
    state: (k < i ? "past" : k === i ? "now" : "next") as "past" | "now" | "next",
    f: week[k],
  })).filter((d) => d.f.some(Boolean));
}
export const dm = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;

/* Afhalen van bestellingen. */
/** Kiesbare afhaaluren: elk half uur van 9:00 tot 17:00. */
export const UREN = Array.from({ length: 17 }, (_, i) => `${9 + (i >> 1)}:${i % 2 ? "30" : "00"}`);
export const AFHAAL_UREN = "tussen 9:00 en 17:00";
/** Dagen waarop niet afgehaald kan worden: 25 december en 1 januari. Verwacht "jjjj-mm-dd". */
export const geenAfhaling = (iso: string) => /-(12-25|01-01)$/.test(iso);
export const GEEN_AFHALING = "Op 25 december en 1 januari kun je niet afhalen. Kies een andere dag.";
