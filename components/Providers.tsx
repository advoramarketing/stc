"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { type Seizoen, type Settings, SEIZOENEN, seizoenVan } from "@/lib/settings";
import { belgianToday, zomerdag } from "@/lib/data";
import { meet } from "@/lib/pixel";

/* ---------- mandje ---------- */
/* Sleutel: "taart|personen", waarde: aantal. */
export type Cart = Record<string, number>;
export const split = (k: string) => k.split("|") as [string, string];
export const cartTotal = (c: Cart, s: Settings) => Object.entries(c).reduce((t, [k, n]) => t + n * (s.taartPrijzen[+split(k)[1]] || 0), 0);
export const cartCount = (c: Cart) => Object.values(c).reduce((a, b) => a + b, 0);
const KEY = "stc-mand";

type Ctx = {
  settings: Settings;
  /* Het seizoen dat de site toont. */
  seizoen: Seizoen;
  /* Vandaag in België, of in een zomervoorbeeld een dag in de zomer. null tot de pagina in de browser draait. */
  dag: Date | null;
  /* Een seizoen dat de zaak bekijkt via ?voorbeeld=zomer, kerst of jaar. Bezoekers zien dat nooit. */
  voorbeeld: Seizoen | null;
  zetVoorbeeld: (s: Seizoen | null) => void;
  total: number;
  calm: boolean;
  cart: Cart;
  add: (id: string, persons: number, n: number) => void;
  change: (key: string, delta: number) => void;
  clear: () => void;
  hop: number;
  pic: string | null;
  openPic: (id: string | null) => void;
  cake: { id: string; size: number } | null;
  openCake: (c: { id: string; size: number } | null) => void;
  mand: { open: boolean; added: string };
  openMand: (added?: string) => void;
  closeAll: () => void;
};
const C = createContext<Ctx | null>(null);
export const useSite = () => {
  const c = useContext(C);
  if (!c) throw new Error("useSite buiten Providers");
  return c;
};

export const VOORBEELD_KEY = "stc-voorbeeld";

export function Providers({ settings, start, children }: { settings: Settings; start: Seizoen; children: React.ReactNode }) {
  const path = usePathname();
  const [calm, setCalm] = useState(false);
  const [cart, setCart] = useState<Cart>({});
  const [hop, setHop] = useState(0);
  const [pic, setPic] = useState<string | null>(null);
  const [cake, setCake] = useState<Ctx["cake"]>(null);
  const [mand, setMand] = useState({ open: false, added: "" });
  const [loaded, setLoaded] = useState(false);
  const [vandaag, setVandaag] = useState<Date | null>(null);
  const [voorbeeld, setVoorbeeld] = useState<Seizoen | null>(null);

  /* Blijft de pagina open staan, dan springt ze na middernacht vanzelf naar de nieuwe dag (en zo nodig naar een ander seizoen). */
  useEffect(() => {
    const check = () => {
      const t = belgianToday();
      setVandaag((d) => (d && +d === +t ? d : t));
    };
    check();
    const id = setInterval(check, 60000);
    const onVis = () => !document.hidden && check();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  /* Een voorbeeld blijft staan tijdens het rondklikken, tot je het sluit of het tabblad sluit. */
  useEffect(() => {
    let v = new URLSearchParams(location.search).get("voorbeeld");
    try {
      if (v && (SEIZOENEN as string[]).includes(v)) sessionStorage.setItem(VOORBEELD_KEY, v);
      else v = sessionStorage.getItem(VOORBEELD_KEY);
    } catch {}
    if (v && (SEIZOENEN as string[]).includes(v)) setVoorbeeld(v as Seizoen);
  }, []);
  const zetVoorbeeld = useCallback((v: Seizoen | null) => {
    try {
      if (v) sessionStorage.setItem(VOORBEELD_KEY, v);
      else sessionStorage.removeItem(VOORBEELD_KEY);
    } catch {}
    setVoorbeeld(v);
  }, []);

  const seizoen = voorbeeld ?? (vandaag ? seizoenVan(settings, vandaag) : start);
  const dag = useMemo(() => (vandaag && voorbeeld === "zomer" ? zomerdag(vandaag, settings.smaken) : vandaag), [vandaag, voorbeeld, settings.smaken]);
  useEffect(() => {
    document.body.dataset.season = seizoen;
  }, [seizoen]);

  useEffect(() => {
    setCalm(matchMedia("(prefers-reduced-motion:reduce)").matches);
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      const ok: Cart = {};
      /* Taarten die intussen niet meer te koop zijn, vallen uit het mandje. */
      for (const [k, n] of Object.entries(saved)) {
        const [id, p] = split(k);
        if (settings.taarten.some((t) => t.id === id && t.actief) && settings.taartPrijzen[+p] && Number.isInteger(n) && (n as number) > 0) ok[k] = Math.min(50, n as number);
      }
      setCart(ok);
    } catch {}
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, loaded]);

  const closeAll = useCallback(() => {
    setPic(null);
    setCake(null);
    setMand((m) => ({ ...m, open: false }));
  }, []);

  /* De kerstwinkel heeft een eigen kop en eigen kleuren, alleen in het kerstseizoen. */
  useEffect(() => {
    document.body.classList.toggle("shop", seizoen === "kerst" && (path === "/kerstassortiment" || path === "/bestelling"));
    document.body.classList.toggle("beheer", path.startsWith("/admin"));
  }, [path, seizoen]);
  useEffect(() => closeAll(), [path, closeAll]);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      seizoen,
      dag,
      voorbeeld,
      zetVoorbeeld,
      total: cartTotal(cart, settings),
      calm,
      cart,
      add(id, persons, n) {
        const k = `${id}|${persons}`;
        const t = settings.taarten.find((x) => x.id === id);
        meet("AddToCart", { content_ids: [id], content_name: t?.naam || id, content_type: "product", contents: [{ id, quantity: n }], value: n * (settings.taartPrijzen[persons] || 0), currency: "EUR" });
        setCart((c) => ({ ...c, [k]: Math.min(50, (c[k] || 0) + n) }));
        setHop((h) => h + 1);
      },
      change(key, delta) {
        setCart((c) => {
          const v = (c[key] || 0) + delta;
          const next = { ...c };
          if (v < 1) delete next[key];
          else next[key] = Math.min(50, v);
          return next;
        });
        setMand((m) => ({ ...m, added: "" }));
      },
      clear: () => setCart({}),
      hop,
      pic,
      openPic: setPic,
      cake,
      openCake(c) {
        if (c) {
          const t = settings.taarten.find((x) => x.id === c.id);
          meet("ViewContent", { content_ids: [c.id], content_name: t?.naam || c.id, content_type: "product", content_category: "Kersttaarten", value: settings.taartPrijzen[c.size] || 0, currency: "EUR" });
        }
        setCake(c);
      },
      mand,
      openMand: (added = "") => setMand({ open: true, added }),
      closeAll,
    }),
    [settings, seizoen, dag, voorbeeld, zetVoorbeeld, calm, cart, hop, pic, cake, mand, closeAll]
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
