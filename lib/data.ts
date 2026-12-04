/* Alle inhoud die later uit het beheerscherm komt, en de vaste gegevens van de zaak. */

export const SITE = {
  naam: "St. Catherine",
  straat: "Albert I laan 185",
  gemeente: "8620 Nieuwpoort",
  tel: "0471 94 38 58",
  telLink: "tel:+32471943858",
  mail: "info@st-catherine.be",
  btw: "BE 0477.170.219",
  facebook: "https://www.facebook.com/stcnieuwpoort/",
  route: "https://www.google.com/maps/search/?api=1&query=St-Catherine+Albert+I+laan+185+Nieuwpoort",
};

/* Verzonnen voorbeeldsmaken: per dag twee keer roomijs en één sorbet. */
export const WEEK: [string, string, string][] = [
  ["Cuberdon", "Oreo", "Tropical"],
  ["Stracciatella", "Hazelnoot", "Citroen"],
  ["Cookie dough", "Rijstpap", "Passievrucht"],
  ["Tiramisu", "Kokos", "Groene appel"],
  ["Malaga", "Amarena", "Bloedappelsien"],
  ["Advocaat", "Cheesecake", "Peer"],
  ["Munt-chocolade", "Nougat", "Watermeloen"],
];

export type Kind = "" | "fruit" | "choc" | "kar";
export const CAKES: { id: string; naam: string; kind: Kind }[] = [
  { id: "vanille", naam: "Vanille", kind: "" },
  { id: "domino", naam: "Domino", kind: "choc" },
  { id: "chocolade", naam: "Vanille-chocolade", kind: "choc" },
  { id: "mokka", naam: "Vanille-mokka", kind: "kar" },
  { id: "praline", naam: "Vanille-praliné", kind: "kar" },
  { id: "speculoos", naam: "Vanille-speculoos", kind: "kar" },
  { id: "caramel", naam: "Vanille-salted caramel", kind: "kar" },
  { id: "aardbei", naam: "Vanille-aardbei", kind: "fruit" },
  { id: "bosvruchten", naam: "Vanille-yoghurt-bosvruchten", kind: "fruit" },
];
/* Volgorde in de strook op de homepagina. */
export const STRIP = ["speculoos", "mokka", "bosvruchten", "domino", "caramel", "aardbei", "chocolade", "praline", "vanille"];
/* Aantal personen en prijs in euro. */
export const SIZES: Record<number, number> = { 4: 29, 6: 42, 8: 56 };
export const PERSONS = [4, 6, 8];
export const cakeName = (id: string) => CAKES.find((c) => c.id === id)?.naam ?? id;

export type Vid = { id: string; titel: string; tekst: string; duur: string };
export const VIDS: Vid[] = [
  { id: "ontstaan", titel: "Hoe het begon", tekst: "Patrick vertelt hoe zijn grootvader na de oorlog melkboer werd, en hoe het ijs erbij kwam.", duur: "1 min 11" },
  { id: "hoeve", titel: "De melk van de hoeve", tekst: "Bij Bjorn in de stal, drie kilometer van de zee. Zijn 120 koeien geven de melk voor ons roomijs.", duur: "1 min 06" },
  { id: "zomer", titel: "Een zomer achter de toog", tekst: "Gregory over een zomer zonder regen, en over de uren waarop het bij ons het drukst is.", duur: "1 min 06" },
  { id: "evolutie", titel: "Van vroeger naar nu", tekst: "Patrick begon met een paar smaken. Samen met Gregory vertelt hij wat er intussen veranderd is.", duur: "1 min 09" },
  { id: "janne", titel: "Vijf jaar jobstudent", tekst: "Janne werkt hier elke zomer. Ze vertelt over haar mooiste moment van dit jaar.", duur: "43 sec" },
  { id: "ambacht", titel: "IJs leren maken", tekst: "Gregory leerde het vak van Patrick. Hoe dat ging, vertellen ze hier samen.", duur: "51 sec" },
  { id: "generatie", titel: "De derde generatie", tekst: "Laszlo over de zaak overnemen van de vorige generatie.", duur: "46 sec" },
  { id: "gregory", titel: "De kersttaarten", tekst: "Gregory toont hoe hij de ijstaarten voor kerst maakt.", duur: "" },
];
export const vid = (id: string) => VIDS.find((v) => v.id === id) ?? VIDS[0];
/* Startbeeld, korte stille voorproef en de volledige video. */
export const poster = (id: string) => (id === "gregory" ? "/media/gregory.jpg" : `/media/w-${id}.jpg`);
export const teaser = (id: string) => `/media/t-${id}.mp4`;
/* De volledige video's zijn te groot voor de repo. Zet NEXT_PUBLIC_VIDEO_BASE op de map waar ze gehost staan. */
const VIDEO_BASE = (process.env.NEXT_PUBLIC_VIDEO_BASE || "/media").replace(/\/$/, "");
export const fullVideo = (id: string) => `${VIDEO_BASE}/${id === "gregory" ? "gregory" : `v-${id}`}.mp4`;

/* ---------- datum en seizoen ---------- */
export const DAYS = ["Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag", "Zondag"];
export const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
export type Season = "zomer" | "kerst" | "jaar";

/* Altijd de datum in België, ook als de bezoeker in een andere tijdzone zit. */
export function belgianToday(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(now)
      .map((x) => [x.type, +x.value])
  );
  return new Date(p.year, p.month - 1, p.day);
}
/* Zomer: 1 juli tot en met 31 augustus. Kerst: vanaf 15 november. */
export function seasonOf(d: Date): Season {
  const k = (d.getMonth() + 1) * 100 + d.getDate();
  return k >= 701 && k <= 831 ? "zomer" : k >= 1115 ? "kerst" : "jaar";
}
/* Alleen dagen van 1 juli tot en met 31 augustus, met de stand tegenover vandaag. */
export function weekOf(today: Date) {
  const i = (today.getDay() + 6) % 7;
  return DAYS.map((name, k) => ({
    name,
    date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - i + k),
    state: (k < i ? "past" : k === i ? "now" : "next") as "past" | "now" | "next",
    f: WEEK[k],
  })).filter((d) => seasonOf(d.date) === "zomer");
}
export const dm = (d: Date) => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
/* Buiten de zomer toont het voorbeeld dinsdag 6 juli 2027. */
export const DEMO_DAY = new Date(2027, 6, 6);
