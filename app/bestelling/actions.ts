"use server";
import { randomInt } from "node:crypto";
import { AFHAAL_UREN, GEEN_AFHALING, TELEFONISCH, MONTHS, SITE, TE_KORT, WINTER, UREN, belgianToday, eersteAfhaaldag, geenAfhaling, inWinterpauze, enkelTelefonisch } from "@/lib/data";
import { SHOP_TO, layout, p, sendMail, tabel } from "@/lib/mail";
import { DAYS, PERSONS, euro, seizoenVan } from "@/lib/settings";
import { getSettings } from "@/lib/store";
import { type Bestelling, bewaarBestelling, nummerVrij } from "@/lib/orders";

export type OrderInput = { naam: string; tel: string; mail: string; dag: string; uur?: string; opmerking: string; cart: Record<string, number>; website?: string };
export type OrderResult = { ok: true; nummer: string; dag: string; uur: string; regels: [string, string][]; totaal: string; kopie: boolean } | { ok: false; fout: string };

const kort = (v: unknown, max: number) => (typeof v === "string" ? v : "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const MAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/* Plaatst een bestelling: de zaak krijgt de bestelling, de klant een bevestiging.
   Prijzen en taarten komen altijd uit de instellingen op de server, nooit uit de browser. */
export async function placeOrder(input: OrderInput): Promise<OrderResult> {
  /* Verborgen veld dat alleen robots invullen: doe alsof het gelukt is. */
  if (kort(input?.website, 200)) return { ok: true, nummer: "", dag: "", uur: "", regels: [], totaal: "", kopie: false };

  const s = await getSettings();
  if (seizoenVan(s, belgianToday()) !== "kerst") return { ok: false, fout: "De kerstwinkel is op dit moment gesloten." };

  const naam = kort(input?.naam, 80),
    tel = kort(input?.tel, 30),
    mail = kort(input?.mail, 120).toLowerCase(),
    opmerking = (typeof input?.opmerking === "string" ? input.opmerking : "").trim().slice(0, 600);
  if (naam.length < 2) return { ok: false, fout: "Vul je naam in." };
  if (tel.replace(/\D/g, "").length < 8) return { ok: false, fout: "Vul een geldig telefoonnummer in." };
  if (!MAIL.test(mail)) return { ok: false, fout: "Vul een geldig e-mailadres in." };

  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(kort(input?.dag, 10));
  const d = m && new Date(+m[1], +m[2] - 1, +m[3]);
  if (!d || d.getMonth() !== +m![2] - 1) return { ok: false, fout: "Kies een afhaaldag." };
  const vandaag = belgianToday();
  if (+d < +vandaag) return { ok: false, fout: "De afhaaldag ligt in het verleden." };
  if (+d < +eersteAfhaaldag(vandaag)) return { ok: false, fout: TE_KORT };
  if (geenAfhaling(m![0])) return { ok: false, fout: GEEN_AFHALING };
  if (enkelTelefonisch(m![0], vandaag)) return { ok: false, fout: TELEFONISCH };
  if (inWinterpauze(m![0])) return { ok: false, fout: WINTER };
  if (+d > +vandaag + 120 * 864e5) return { ok: false, fout: "Kies een afhaaldag binnen de komende maanden." };
  const dag = `${DAYS[(d.getDay() + 6) % 7].toLowerCase()} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const uur = UREN.includes(kort(input?.uur, 5)) ? kort(input?.uur, 5) : "";
  const wanneer = uur ? `${dag}, rond ${uur}` : `${dag}, ${AFHAAL_UREN} (geen uur opgegeven)`;

  const regels: [string, string][] = [];
  const bewaard: Bestelling["regels"] = [];
  let totaal = 0,
    aantal = 0;
  for (const [k, n] of Object.entries(input?.cart && typeof input.cart === "object" ? input.cart : {})) {
    const [id, pers] = k.split("|");
    const taart = s.taarten.find((t) => t.id === id && t.actief);
    if (!taart || !PERSONS.includes(+pers)) return { ok: false, fout: "Een taart in je mandje is niet meer te koop. Kijk je mandje na." };
    if (!Number.isInteger(n) || n < 1 || n > 50) return { ok: false, fout: "Het aantal taarten klopt niet. Kijk je mandje na." };
    const bedrag = n * s.taartPrijzen[+pers];
    totaal += bedrag;
    aantal += n;
    regels.push([`${n} x ${taart.naam}, ${pers} personen`, euro(bedrag)]);
    bewaard.push({ tekst: `${n} x ${taart.naam}, ${pers} personen`, aantal: n, taart: taart.naam, personen: +pers, bedrag });
  }
  if (!regels.length) return { ok: false, fout: "Je mandje is leeg." };
  if (aantal > 100) return { ok: false, fout: "Voor zo'n grote bestelling neem je best even contact op." };

  const maakNummer = () => `${String(vandaag.getFullYear()).slice(2)}${String(vandaag.getMonth() + 1).padStart(2, "0")}${String(vandaag.getDate()).padStart(2, "0")}-${randomInt(1000, 10000)}`;
  let nummer = maakNummer();
  for (let i = 0; i < 5 && !(await nummerVrij(nummer)); i++) nummer = maakNummer();
  const metTotaal: [string, string][] = [...regels, ["Totaal", euro(totaal)]];
  const lijst = metTotaal.map(([a, b]) => `${a}: ${b}`).join("\n");
  const klant: [string, string][] = [
    ["Naam", naam],
    ["Telefoon", tel],
    ["E-mail", mail],
    ["Afhalen op", wanneer],
  ];

  /* 1. De zaak. Lukt dit niet, dan is er geen bestelling en blijft het mandje staan. */
  const zaak = await sendMail({
    to: SHOP_TO,
    replyTo: mail,
    subject: `Kerstbestelling ${nummer}: ${naam}, afhalen op ${dag}${uur ? ` om ${uur}` : ""}`,
    text: `Nieuwe bestelling ${nummer}\n\n${lijst}\n\n${klant.map(([a, b]) => `${a}: ${b}`).join("\n")}${opmerking ? `\n\nOpmerking:\n${opmerking}` : ""}\n\nAntwoord op deze mail om de klant te bereiken.`,
    html: layout(`Nieuwe bestelling ${nummer}`, tabel(metTotaal, true) + tabel(klant) + (opmerking ? p(`Opmerking:\n${opmerking}`) : "") + p("Antwoord op deze mail om de klant te bereiken.")),
  });
  if (!zaak.ok) return { ok: false, fout: `Je bestelling kon niet verstuurd worden. Probeer het opnieuw of bel ons op ${SITE.tel}.` };

  /* Bewaren voor het overzicht in het beheer. Lukt dat niet, dan staat de bestelling toch in de mail. */
  await bewaarBestelling({ nummer, geplaatst: new Date().toISOString(), afhaal: m![0], uur, naam, tel, mail, regels: bewaard, totaal, opmerking }).catch((e) =>
    console.error("Bestelling bewaren mislukt:", e)
  );

  /* 2. De klant. Lukt dit niet, dan is de bestelling er wel: we zeggen dat erbij. */
  const intro = `Dag ${naam},\n\nBedankt voor je bestelling. We hebben ze goed ontvangen en maken alles klaar tegen ${dag}.\n\n${uur ? `We verwachten je rond ${uur}. Lukt dat niet, dan kun je die dag ${AFHAAL_UREN} langskomen.` : `Afhalen kan die dag ${AFHAAL_UREN}.`}`;
  const slot = `Afhalen doe je in onze zaak: ${SITE.straat}, ${SITE.gemeente}. Je betaalt bij het afhalen.\n\nWil je iets wijzigen? Antwoord op deze mail of bel ons op ${SITE.tel}. Vermeld je bestelnummer ${nummer}.`;
  const kopie = await sendMail({
    to: mail,
    replyTo: SHOP_TO,
    subject: `Je bestelling bij St. Catherine (${nummer})`,
    text: `${intro}\n\n${lijst}${opmerking ? `\n\nJe opmerking:\n${opmerking}` : ""}\n\n${slot}\n\nTot dan,\nSt. Catherine`,
    html: layout("Je bestelling is binnen", p(intro) + tabel(metTotaal, true) + (opmerking ? p(`Je opmerking:\n${opmerking}`) : "") + p(slot) + p("Tot dan,\nSt. Catherine")),
  });

  return { ok: true, nummer, dag, uur, regels, totaal: euro(totaal), kopie: kopie.ok };
}
