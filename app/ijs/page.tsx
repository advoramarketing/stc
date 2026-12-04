import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "IJs en prijzen",
  description: "Onze vaste smaken roomijs en sorbet, met de prijzen per bol, per halve liter en per liter.",
};

const ROOM = ["Vanille", "Domino", "Chocolade", "Mokka", "Speculoos", "Praliné", "Salted caramel", "Witte chocolade", "Pistache", "Yoghurt-bosvruchten", "Griekse yoghurt-passievrucht", "Kers", "Aardbei", "Banaan", "Meloen"];
const SORBET = ["Limoncello", "Framboos", "Donkere chocolade", "Mango"];
/* Prijzen van zomer 2025, nog te bevestigen. */
const IJS: [string, string][] = [["1 bol", "3,00"], ["2 bollen", "5,00"], ["Extra bol", "2,00"], ["Halve liter", "9,00"], ["Liter", "16,00"]];
const EXTRA: [string, string][] = [["Luikse wafel", "3,00"], ["Discodip", "0,50"], ["M&M’s of marshmallow", "1,00"], ["Brésilienne of hagelslag", "1,00"], ["Warme of frisse drank", "3,00"]];

const Lijst = ({ items }: { items: [string, string][] }) => (
  <ul>
    {items.map(([n, p]) => (
      <li key={n}>
        <span>{n}</span>
        <b>€ {p}</b>
      </li>
    ))}
  </ul>
);

export default function Page() {
  return (
    <div className="page wrap">
      <div className="smk">
        <figure>
          <img src="/media/k-pothand.jpg" alt="Potje roomijs boven de bakken in de toog" />
        </figure>
        <div>
          <h1>IJs en prijzen</h1>
          <p className="lead">Deze smaken vind je altijd in onze toog. In juli en augustus komen er elke dag drie bij.</p>
          <h2>Roomijs</h2>
          <ul className="gr">
            {ROOM.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h2>Sorbet, zonder lactose</h2>
          <ul className="gr so">
            {SORBET.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <Link className="btn soft" href="/smaken-van-de-week">
            Smaken van de week
          </Link>
          <div className="krt">
            <div>
              <h2>IJs</h2>
              <Lijst items={IJS} />
            </div>
            <div>
              <h2>Wafels en extra’s</h2>
              <Lijst items={EXTRA} />
            </div>
            <p className="note">Prijzen van zomer 2025, nog te bevestigen.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
