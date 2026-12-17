import "server-only";
import { leesBestelmail } from "./leesBestelmail";
import { bewaarBestelling, nummerVrij } from "./orders";

/* Haalt de bestellingen op die vóór het overzicht bestond enkel als mail via Resend verstuurd zijn.
   Bestellingen die al in het overzicht staan, blijven zoals ze zijn. */
/* Een aparte sleutel met Full access, alleen voor deze import. Na het ophalen mag ze weer weg. */
const KEY = process.env.RESEND_IMPORT_KEY || process.env.RESEND_API_KEY || "";
const API = "https://api.resend.com";
const wacht = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Lijst = { data?: { id: string; subject?: string; created_at?: string }[]; has_more?: boolean };
export type ImportResultaat = { ok: true; gevonden: number; nieuw: number; onleesbaar: number } | { ok: false; fout: string };

async function vraag(pad: string) {
  /* Resend laat standaard 2 vragen per seconde toe. */
  await wacht(600);
  return fetch(`${API}${pad}`, { headers: { Authorization: `Bearer ${KEY}` }, cache: "no-store" });
}

export async function importeerUitResend(): Promise<ImportResultaat> {
  if (!KEY) return { ok: false, fout: "Er is geen Resend-sleutel ingesteld op de site." };

  const mails: { id: string; created_at: string; subject: string }[] = [];
  let na = "";
  for (let pagina = 0; pagina < 20; pagina++) {
    const r = await vraag(`/emails?limit=100${na ? `&after=${na}` : ""}`);
    if (r.status === 401 || r.status === 403)
      return {
        ok: false,
        fout: "De Resend-sleutel mag alleen mails versturen, niet lezen. Maak in Resend een sleutel met Full access, zet die in Vercel als RESEND_IMPORT_KEY, deploy opnieuw en probeer nog eens.",
      };
    if (!r.ok) {
      console.error("Resend-lijst:", r.status, await r.text());
      return { ok: false, fout: `Resend gaf een fout (${r.status}). Probeer het straks opnieuw.` };
    }
    const j = (await r.json()) as Lijst;
    const data = j.data ?? [];
    for (const m of data) if (m.subject?.startsWith("Kerstbestelling ") && m.created_at) mails.push({ id: m.id, created_at: m.created_at, subject: m.subject });
    if (!j.has_more || !data.length) break;
    na = data[data.length - 1].id;
  }

  let nieuw = 0,
    onleesbaar = 0;
  for (const m of mails) {
    const nummer = /^Kerstbestelling (\d{6}-\d{4})/.exec(m.subject)?.[1];
    if (nummer && !(await nummerVrij(nummer))) continue;
    const r = await vraag(`/emails/${m.id}`);
    if (!r.ok) {
      onleesbaar++;
      continue;
    }
    const e = (await r.json()) as { text?: string | null };
    const t = new Date(m.created_at.replace(" ", "T").replace(/\+00(:00)?$/, "Z"));
    const geplaatst = Number.isNaN(+t) ? new Date().toISOString() : t.toISOString();
    const b = e.text ? leesBestelmail(e.text, geplaatst) : null;
    if (!b) {
      onleesbaar++;
      continue;
    }
    if (!(await nummerVrij(b.nummer))) continue;
    await bewaarBestelling(b);
    nieuw++;
  }
  return { ok: true, gevonden: mails.length, nieuw, onleesbaar };
}
