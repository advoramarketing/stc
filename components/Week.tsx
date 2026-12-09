"use client";
import Link from "next/link";
import { dm, sleutel, weekOf } from "@/lib/data";
import { useSite } from "./Providers";

const SOORT = ["Roomijs", "Roomijs", "Sorbet"];

/* De drie smaken van vandaag, op de homepagina in de zomer. */
export function TodayFlavours() {
  const { settings, dag } = useSite();
  const n = dag && weekOf(dag, settings.smaken).find((x) => x.state === "now");
  if (!n) return null;
  const laatste = sleutel(n.date).endsWith("08-31");
  return (
    <section className="sec wrap" data-in="zomer">
      <div className="mid">
        <h2>Vandaag in de toog</h2>
        <p className="muted">
          {n.name} {dm(n.date)}.{n.f && (laatste ? " De laatste dag van de zomer." : " Morgen staan er drie andere.")}
        </p>
      </div>
      <ul className="today">
        {n.f ? (
          n.f.map((f, i) => (
            <li key={i}>
              <small>{SOORT[i]}</small>
              <strong>{f}</strong>
            </li>
          ))
        ) : (
          <li className="volgt">
            <strong>De smaken volgen nog</strong>
          </li>
        )}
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
  const { settings, dag } = useSite();
  const w = dag ? weekOf(dag, settings.smaken) : [];
  return (
    <>
      {/* Buiten de zomer: wanneer de dagsmaken terugkomen. */}
      <div data-in="kerst jaar">
        <div className="mid">
          <h1>Smaken van de week</h1>
          <p className="lead">Van 1 juli tot en met 31 augustus staan er elke dag twee andere roomijssmaken en een sorbet in onze toog, naast onze vaste smaken. Tot in de zomer!</p>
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
        {dag && w.length === 0 ? (
          <p className="lead">De smaken van deze week volgen nog. Tot dan vind je onze vaste smaken bij IJs en prijzen.</p>
        ) : (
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
                {x.f ? (
                  <>
                    <span>{x.f[0]}</span>
                    <span>{x.f[1]}</span>
                    <span className="s">{x.f[2]}</span>
                  </>
                ) : (
                  <span className="volgt">De smaken volgen nog</span>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </>
  );
}
