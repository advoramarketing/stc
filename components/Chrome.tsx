"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SITE, type Season } from "@/lib/data";
import { Icon } from "./Icon";
import { cartCount, useSite } from "./Providers";

type Item = { href: string; label: string; in?: string };
const LEFT: Item[] = [
  { href: "/kerstassortiment", label: "Kerstassortiment", in: "kerst" },
  { href: "/smaken-van-de-week", label: "Smaken van de week", in: "zomer" },
  { href: "/ijs", label: "IJs en prijzen" },
];
const RIGHT: Item[] = [
  { href: "/verhaal", label: "Ons verhaal" },
  { href: "/onze-zomers", label: "Onze zomers" },
  { href: "/contact", label: "Contact" },
];

function Links({ items }: { items: Item[] }) {
  const path = usePathname();
  return (
    <ul>
      {items.map((i) => (
        <li key={i.href} data-in={i.in}>
          <Link href={i.href} aria-current={path === i.href ? "page" : undefined}>
            {i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <header className="site">
      <div className="wrap">
        <nav className="d" aria-label="Hoofdmenu">
          <Links items={LEFT} />
        </nav>
        <Link href="/" aria-label="St. Catherine, naar de homepagina">
          <i className="logo" />
        </Link>
        <div className="right">
          <nav className="d" aria-label="Meer pagina's">
            <Links items={RIGHT} />
          </nav>
          <button id="menu" aria-label="Menu" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen((o) => !o)}>
            <Icon name="menu" />
          </button>
        </div>
        <nav id="mnav" className={open ? "open" : undefined} aria-label="Menu op gsm" onClick={() => setOpen(false)}>
          <Links items={[{ href: "/", label: "Home" }, ...LEFT, ...RIGHT]} />
        </nav>
      </div>
    </header>
  );
}

export function ShopBar() {
  const { cart, hop, openMand } = useSite();
  const n = cartCount(cart);
  return (
    <header className="shopbar">
      <div className="wrap">
        <Link className="back" href="/">
          <Icon name="prev" />
          <span>Naar de website</span>
        </Link>
        <Link href="/kerstassortiment" aria-label="St. Catherine, kerstwinkel">
          <i className="logo" />
        </Link>
        <button className={hop ? "cartb hop" : "cartb"} aria-label={`Mandje, ${n} ${n === 1 ? "taart" : "taarten"}`} onClick={() => openMand()}>
          <span>Mandje</span> <b key={hop}>{n}</b>
        </button>
      </div>
    </header>
  );
}

const SEASONS: [Season, string][] = [
  ["kerst", "kerst"],
  ["zomer", "zomer"],
  ["jaar", "rest van het jaar"],
];

export function Footer() {
  const { season, setSeason } = useSite();
  const router = useRouter();
  return (
    <footer>
      <div className="wrap">
        <div>
          <i className="logo" />
          <p>Ambachtelijk roomijs sinds 1958</p>
        </div>
        <ul>
          <li data-in="kerst">
            <Link href="/kerstassortiment">Kerstassortiment</Link>
          </li>
          <li>
            <Link href="/smaken-van-de-week">Smaken van de week</Link>
          </li>
          {[LEFT[2], ...RIGHT].map((i) => (
            <li key={i.href}>
              <Link href={i.href}>{i.label}</Link>
            </li>
          ))}
        </ul>
        <ul>
          <li>{SITE.straat}</li>
          <li>{SITE.gemeente}</li>
          <li>{SITE.tel}</li>
          <li>{SITE.mail}</li>
          <li>
            <a href={SITE.facebook} target="_blank" rel="noopener">
              Facebook
            </a>
          </li>
        </ul>
        <div className="end">
          <span>
            {SITE.naam}, {SITE.btw}
          </span>
          {/* Voorbeeldschakelaar: laat de drie seizoenen zien. Moet weg voor de site live gaat. */}
          <div className="sw" role="group" aria-label="Voorbeeldweergave">
            Toon de site in{" "}
            {SEASONS.map(([s, label]) => (
              <button
                key={s}
                aria-pressed={season === s}
                onClick={() => {
                  setSeason(s);
                  router.push("/");
                  scrollTo(0, 0);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
