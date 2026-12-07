import "server-only";
import { cache } from "react";
import { promises as fs } from "node:fs";
import path from "node:path";
import { DEFAULTS, type Settings, sanitize } from "./settings";

/* Waar de instellingen bewaard worden.
   Online: een Redis-database met REST-toegang (Upstash, via Vercel > Storage). Vercel zet de variabelen vanzelf.
   Lokaal, zonder die variabelen: het bestand .data/settings.json. */
const URL = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || "").replace(/\/$/, "");
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || "";
const KEY = "stc-settings";
const FILE = path.join(process.cwd(), ".data", "settings.json");
const remote = !!(URL && TOKEN);

export const storeInfo = () => (remote ? "database" : process.env.VERCEL ? "geen" : "bestand");

async function read(): Promise<unknown> {
  if (remote) {
    /* Geen cache-optie: een gewone pagina leest dit één keer en blijft statisch tot het beheerscherm ze ververst. */
    const r = await fetch(`${URL}/get/${KEY}`, { headers: { Authorization: `Bearer ${TOKEN}` } });
    if (!r.ok) throw new Error(`Opslag antwoordt met ${r.status}`);
    const { result } = (await r.json()) as { result: string | null };
    return result ? JSON.parse(result) : null;
  }
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return null;
  }
}

/* De site moet blijven werken als de opslag even niet antwoordt: dan tonen we de beginwaarden. */
export const getSettings = cache(async (): Promise<Settings> => {
  try {
    return sanitize(await read());
  } catch (e) {
    console.error("Instellingen lezen mislukt, beginwaarden gebruikt:", e);
    return DEFAULTS;
  }
});

export async function saveSettings(s: Settings) {
  const body = JSON.stringify(s);
  if (remote) {
    const r = await fetch(`${URL}/set/${KEY}`, { method: "POST", headers: { Authorization: `Bearer ${TOKEN}` }, body, cache: "no-store" });
    if (!r.ok) throw new Error(`Opslag antwoordt met ${r.status}`);
    return;
  }
  if (process.env.VERCEL) throw new Error("Er is nog geen database gekoppeld. Voeg in Vercel onder Storage een Upstash Redis-database toe.");
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(s, null, 2));
}
