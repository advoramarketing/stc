import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/* De bestellingen, zodat de zaak ze in het beheer kan bekijken.
   Online in dezelfde Redis-database als de instellingen (één hash, één veld per bestelling),
   lokaal in .data/bestellingen.json. Twee maanden na de afhaaldag worden ze vanzelf gewist. */
export type Bestelling = {
  nummer: string;
  geplaatst: string; // ISO-tijdstip
  afhaal: string; // YYYY-MM-DD
  uur: string;
  naam: string;
  tel: string;
  mail: string;
  regels: { tekst: string; aantal: number; taart: string; personen: number; bedrag: number }[];
  totaal: number;
  opmerking: string;
  afgehaald?: boolean;
};

const URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const KEY = "stc-bestellingen";
const FILE = path.join(process.cwd(), ".data", "bestellingen.json");
const remote = !!(URL && TOKEN);
const BEWAAR_DAGEN = 60;

async function redis(cmd: (string | number)[]) {
  const r = await fetch(URL, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(cmd), cache: "no-store" });
  if (!r.ok) throw new Error(`Opslag antwoordt met ${r.status}`);
  return ((await r.json()) as { result: unknown }).result;
}

async function leesBestand(): Promise<Record<string, Bestelling>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}
async function schrijfBestand(alles: Record<string, Bestelling>) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(alles, null, 2));
}

/* Is dit bestelnummer nog niet gebruikt? Bij twijfel (opslag antwoordt niet) zeggen we ja. */
export async function nummerVrij(nummer: string) {
  try {
    if (remote) return !(await redis(["HEXISTS", KEY, nummer]));
    return !(await leesBestand())[nummer];
  } catch {
    return true;
  }
}

export async function bewaarBestelling(b: Bestelling) {
  if (remote) return void (await redis(["HSET", KEY, b.nummer, JSON.stringify(b)]));
  if (process.env.VERCEL) return;
  const alles = await leesBestand();
  alles[b.nummer] = b;
  await schrijfBestand(alles);
}

/* Alle bestellingen, nieuwste eerst. Wist meteen wat langer dan twee maanden voorbij is. */
export async function alleBestellingen(): Promise<Bestelling[]> {
  let lijst: Bestelling[] = [];
  if (remote) {
    const plat = ((await redis(["HGETALL", KEY])) as string[] | null) ?? [];
    for (let i = 1; i < plat.length; i += 2) {
      try {
        lijst.push(JSON.parse(plat[i]));
      } catch {}
    }
  } else lijst = Object.values(await leesBestand());

  const grens = new Date(Date.now() - BEWAAR_DAGEN * 864e5).toISOString().slice(0, 10);
  const oud = lijst.filter((b) => b.afhaal < grens).map((b) => b.nummer);
  if (oud.length) {
    if (remote) await redis(["HDEL", KEY, ...oud]).catch((e) => console.error("Oude bestellingen wissen mislukt:", e));
    else if (!process.env.VERCEL) {
      const alles = await leesBestand();
      for (const n of oud) delete alles[n];
      await schrijfBestand(alles);
    }
    lijst = lijst.filter((b) => b.afhaal >= grens);
  }
  return lijst.sort((a, b) => b.geplaatst.localeCompare(a.geplaatst));
}

export async function zetAfgehaald(nummer: string, afgehaald: boolean) {
  if (remote) {
    const ruw = (await redis(["HGET", KEY, nummer])) as string | null;
    if (!ruw) return false;
    await redis(["HSET", KEY, nummer, JSON.stringify({ ...JSON.parse(ruw), afgehaald })]);
    return true;
  }
  const alles = await leesBestand();
  if (!alles[nummer]) return false;
  alles[nummer].afgehaald = afgehaald;
  await schrijfBestand(alles);
  return true;
}
