"use client";
import { useEffect, useState } from "react";
import { DAYS, DEMO_DAY, belgianToday, dm, seasonOf, weekOf } from "@/lib/data";

/* In de zomer: vandaag. Daarbuiten: een voorbeelddag, zodat het weekbord te bekijken blijft. */
function useDay() {
  const [base, setBase] = useState(DEMO_DAY);
  const [day, setDay] = useState(DEMO_DAY);
  useEffect(() => {
    const check = () => {
      const t = belgianToday();
      if (seasonOf(t) === "zomer") {
        setBase((b) => (+b === +t ? b : t));
        setDay((d) => (+d === +t ? d : t));
      }
    };
    check();
    const onVis = () => !document.hidden && check();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return { base, day, setDay };
}

export function TodayFlavours() {
  const { day } = useDay();
  const n = weekOf(day).find((x) => x.state === "now")!;
  return (
    <>
      <div className="mid">
        <h2>Vandaag in de toog</h2>
        <p className="muted">
          {n.name} {dm(n.date)}. Morgen staan er drie andere.
        </p>
      </div>
      <ul className="today">
        {n.f.map((f, i) => (
          <li key={f}>
            <small>{i < 2 ? "Roomijs" : "Sorbet"}</small>
            <strong>{f}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}

export function WeekBoard() {
  const { base, day, setDay } = useDay();
  const w = weekOf(day);
  const idx = (base.getDay() + 6) % 7;
  const at = (i: number) => new Date(base.getFullYear(), base.getMonth(), base.getDate() - idx + i);
  return (
    <>
      <div className="intro">
        <h1>Smaken van de week</h1>
        <p className="lead">
          Van {dm(w[0].date)} tot en met {dm(w[w.length - 1].date)}. Elke dag twee andere roomijssmaken en een sorbet, naast onze vaste smaken.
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
            <span className="s">{x.f[2]}</span>
          </li>
        ))}
      </ol>
      {/* Voorbeeld: moet weg zodra de echte smaken uit het beheerscherm komen. */}
      <div className="demo">
        <label htmlFor="dayv">Voorbeeld met verzonnen smaken. Doe alsof het vandaag</label>{" "}
        <select id="dayv" value={(day.getDay() + 6) % 7} onChange={(e) => setDay(at(+e.target.value))}>
          {DAYS.map((n, i) => seasonOf(at(i)) === "zomer" && <option key={n} value={i}>{n.toLowerCase()}</option>)}
        </select>{" "}
        is.
      </div>
    </>
  );
}
