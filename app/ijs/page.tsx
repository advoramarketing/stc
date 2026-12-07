import type { Metadata } from "next";
import Link from "next/link";
import { type Prijs, euro } from "@/lib/settings";
import { getSettings } from "@/lib/store";

export const metadata: Metadata = {
  title: "IJs en prijzen",
  description: "Onze vaste smaken roomijs en sorbet, met de prijzen per bol, per halve liter en per liter.",
};

const Lijst = ({ items }: { items: Prijs[] }) => (
  <ul>
    {items.map((x) => (
      <li key={x.naam}>
        <span>{x.naam}</span>
        <b>{euro(x.prijs, true)}</b>
      </li>
    ))}
  </ul>
);

export default async function Page() {
  const s = await getSettings();
  return (
    <div className="page wrap">
      <div className="smk">
        <figure>
          <img src="/media/k-pothand.jpg" alt="Potje roomijs boven de bakken in de toog" />
        </figure>
        <div>
          <h1>IJs en prijzen</h1>
          <p className="lead">Deze smaken vind je altijd in onze toog. In de zomer komen er elke dag drie bij.</p>
          <h2>Roomijs</h2>
          <ul className="gr">
            {s.roomijs.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <h2>Sorbet, zonder lactose</h2>
          <ul className="gr so">
            {s.sorbet.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <Link className="btn soft" data-in="zomer" href="/smaken-van-de-week">
            Smaken van de week
          </Link>
          <div className="krt">
            <div>
              <h2>IJs</h2>
              <Lijst items={s.prijzenIjs} />
            </div>
            <div>
              <h2>Wafels en extra’s</h2>
              <Lijst items={s.prijzenExtra} />
            </div>
            {s.prijsNota && <p className="note">{s.prijsNota}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
