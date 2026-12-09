"use client";

/* Meta Pixel van St. Catherine.
   - Laadt pas nadat de bezoeker "Dat mag" kiest (Belgische cookieregels). Voor die keuze gaat er niets naar Meta.
   - De keuze staat in localStorage onder "stc-meta": "ja" of "nee".
   - meet() mag overal opgeroepen worden: zonder toestemming doet het niets.
   - Met ?voorbeeld in het adres (of een lopend voorbeeld), op /admin of lokaal wordt er nooit gemeten. */
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "1483880027228703";
export const KEUZE_KEY = "stc-meta";

type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue: unknown[]; push: unknown; loaded: boolean; version: string };
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

let aan = false;
const wacht: [string, Record<string, unknown>, string | undefined][] = [];

export function magMeten() {
  if (!PIXEL_ID || typeof window === "undefined") return false;
  if (new URLSearchParams(location.search).has("voorbeeld")) return false;
  try {
    if (sessionStorage.getItem("stc-voorbeeld")) return false;
  } catch {}
  if (location.pathname.startsWith("/admin")) return false;
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return false;
  return true;
}

export function leesKeuze(): string | null {
  try {
    return localStorage.getItem(KEUZE_KEY);
  } catch {
    return null;
  }
}
export function bewaarKeuze(v: "ja" | "nee" | null) {
  try {
    if (v === null) localStorage.removeItem(KEUZE_KEY);
    else localStorage.setItem(KEUZE_KEY, v);
  } catch {}
}

/* Laadt het standaardscript van Meta en telt de eerste paginaweergave. */
export function startPixel() {
  if (aan || !magMeten()) return;
  aan = true;
  if (!window.fbq) {
    const n = function (...a: unknown[]) {
      if (n.callMethod) n.callMethod(...a);
      else n.queue.push(a);
    } as Fbq;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    window.fbq = n;
    if (!window._fbq) window._fbq = n;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  window.fbq!("consent", "grant");
  window.fbq!("init", PIXEL_ID);
  window.fbq!("track", "PageView");
  for (const [naam, data, id] of wacht.splice(0)) stuur(naam, data, id);
}

export function stopPixel() {
  if (aan && window.fbq) window.fbq("consent", "revoke");
  aan = false;
}

function stuur(naam: string, data: Record<string, unknown>, id?: string) {
  const standaard = ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Purchase", "Lead", "Contact"];
  window.fbq!(standaard.includes(naam) ? "track" : "trackCustom", naam, data, id ? { eventID: id } : undefined);
}

/* Een gebeurtenis meten. Komt ze binnen vlak voor de toestemming (zelfde pagina), dan wordt ze nagestuurd. */
export function meet(naam: string, data: Record<string, unknown> = {}, id?: string) {
  if (!magMeten()) return;
  if (aan && window.fbq) stuur(naam, data, id);
  else if (leesKeuze() !== "nee" && wacht.length < 20) wacht.push([naam, data, id]);
}

export function paginaWeergave() {
  if (aan && window.fbq) window.fbq("track", "PageView");
}
