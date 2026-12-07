"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Settings } from "@/lib/settings";

/* ---------- mandje ---------- */
/* Sleutel: "taart|personen", waarde: aantal. */
export type Cart = Record<string, number>;
export const split = (k: string) => k.split("|") as [string, string];
export const cartTotal = (c: Cart, s: Settings) => Object.entries(c).reduce((t, [k, n]) => t + n * (s.taartPrijzen[+split(k)[1]] || 0), 0);
export const cartCount = (c: Cart) => Object.values(c).reduce((a, b) => a + b, 0);
const KEY = "stc-mand";

type Ctx = {
  settings: Settings;
  total: number;
  calm: boolean;
  cart: Cart;
  add: (id: string, persons: number, n: number) => void;
  change: (key: string, delta: number) => void;
  clear: () => void;
  hop: number;
  video: string | null;
  openVid: (id: string | null) => void;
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

export function Providers({ settings, children }: { settings: Settings; children: React.ReactNode }) {
  const path = usePathname();
  const [calm, setCalm] = useState(false);
  const [cart, setCart] = useState<Cart>({});
  const [hop, setHop] = useState(0);
  const [video, setVideo] = useState<string | null>(null);
  const [pic, setPic] = useState<string | null>(null);
  const [cake, setCake] = useState<Ctx["cake"]>(null);
  const [mand, setMand] = useState({ open: false, added: "" });
  const loaded = useRef(false);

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
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  const closeAll = useCallback(() => {
    setVideo(null);
    setPic(null);
    setCake(null);
    setMand((m) => ({ ...m, open: false }));
  }, []);

  /* De kerstwinkel heeft een eigen kop en eigen kleuren. */
  useEffect(() => {
    document.body.classList.toggle("shop", path === "/kerstassortiment" || path === "/bestelling");
    document.body.classList.toggle("beheer", path.startsWith("/admin"));
    closeAll();
  }, [path, closeAll]);

  const value = useMemo<Ctx>(
    () => ({
      settings,
      total: cartTotal(cart, settings),
      calm,
      cart,
      add(id, persons, n) {
        const k = `${id}|${persons}`;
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
      video,
      openVid: setVideo,
      pic,
      openPic: setPic,
      cake,
      openCake: setCake,
      mand,
      openMand: (added = "") => setMand({ open: true, added }),
      closeAll,
    }),
    [settings, calm, cart, hop, video, pic, cake, mand, closeAll]
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}

/* Knop die een video opent in het grote venster. */
export function VidButton({ id, className, children, ...rest }: { id: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { openVid } = useSite();
  return (
    <button type="button" className={className} onClick={() => openVid(id)} {...rest}>
      {children}
    </button>
  );
}
