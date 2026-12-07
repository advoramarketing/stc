"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { belgianToday, dm, weekOf } from "@/lib/data";
import { useSite } from "./Providers";

/* Vandaag in België. Tot de pagina in de browser draait, is de datum nog niet bekend. */
function useToday() {
  const [day, setDay] = useState<Date | null>(null);
  useEffect(() => {
    const check = () => {
      const t = belgianToday();
      setDay((d) => (d && +d === +t ? d : t));
    };
    check();
    const onVis = () => !document.hidden && check();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return day;
}

/* De drie smaken van vandaag, op de homepagina in de zomerversie. */
export function TodayFlavours() {
  const { settings } = useSite();
  const day = useToday();
  const n = day && weekOf(day, settings.week).find((x) => x.state === "now");
  if (!n) return null;
  const smaken = n.f.map((f, i) => ({ f, soort: i < 2 ? "Roomijs" : "Sorbet" })).filter((x) => x.f);
  return (
    <section className="sec wrap" data-in="zomer">
      <div className="mid">
        <h2>Vandaag in de toog</h2>
        <p className="muted">
          {n.name} {dm(n.date)}. Morgen staan er andere.
        </p>
      </div>
      <ul className="today">
        {smaken.map((x) => (
          <li key={x.f}>
            <small>{x.soort}</small>
            <strong>{x.f}</strong>
          </li>
        ))}
      </ul>
      <div className="more">
        <Link className="btn soft" href="/smaken-van-de-week">
          De hele week
        </Link>
      </div>
    </section>
  );
}

export function WeekBoard() {
  const { settings } = useSite();
  const day = useToday();
  const w = day ? weekOf(day, settings.week) : [];
  return (
    <>
      {/* In de winterversie zijn er geen weeksmaken. */}
      <div data-in="kerst">
        <div className="mid">
          <h1>Smaken van de week</h1>
          <p className="lead">In de zomer staan hier elke dag extra smaken. Tot dan vind je onze vaste smaken bij IJs en prijzen.</p>
          <Link className="btn" href="/ijs">
            IJs en prijzen
          </Link>
        </div>
      </div>
      <div data-in="zomer">
        <div className="intro">
          <h1>Smaken van de week</h1>
          <p className="lead">
            {w.length > 0 && `Van ${dm(w[0].date)} tot en met ${dm(w[w.length - 1].date)}. `}Elke dag twee andere roomijssmaken en een sorbet, naast onze vaste smaken.
          </p>
        </div>
        <ol className="week">
          {w.map((x) => (
            <li key={x.name} className={x.state} aria-current={x.state === "now" ? "date" : undefined}>
              <div className="d">
                {x.state === "now" && <span className="tag">Vandaag</span>}
                <strong>{x.name}</strong>
                <small>
                  {dm(x.date)}
                  {x.state === "past" && <span className="vh">, voorbij</span>}
                </small>
              </div>
              <span>{x.f[0]}</span>
              <span>{x.f[1]}</span>
              {x.f[2] ? <span className="s">{x.f[2]}</span> : <span />}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
