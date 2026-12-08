import Link from "next/link";
import { SITE } from "@/lib/data";
import { TET_HOME } from "@/lib/generated/tetris";
import { KerstStrip } from "@/components/KerstStrip";
import { Tetris } from "@/components/Tetris";
import { TodayFlavours } from "@/components/Week";

const LINE_H = "M0,50 C70,38.5 80,38.5 150,38.5 C300,38.5 300,61.5 450,61.5 C600,61.5 600,38.5 750,38.5 C900,38.5 900,61.5 1050,61.5 C1120,61.5 1130,50 1200,50";
const LINE_V = "M54,0 C54,6 54,6 54,12.5 C54,25 80,25 80,37.5 C80,50 54,50 54,62.5 C54,75 80,75 80,87.5";

/* Alles uit het verhaal van de familie, zie /verhaal. */
const CIJFERS = [
  ["1958", "Het jaar waarin de familie haar eerste ijssalon opende"],
  ["3", "Generaties die het roomijs al draaien"],
  ["20+", "Smaken in de toog, waar het er ooit acht waren"],
  ["3 km", "Van de zee tot de boerderij waar de melk vandaan komt"],
];

const STEPS = [
  { img: "p-koe", alt: "Koe in de stal van boerderij Verstraete", pos: "50% 38%", titel: "Verse hoevemelk", tekst: "De melk komt van Bjorn, drie kilometer van de zee. Twee tot drie keer per week, zonder tussenpersoon." },
  { img: "atelier", alt: "IJsmaker schept vers roomijs uit de machine", pos: "38% 50%", titel: "Zelf gedraaid", tekst: "Wij pasteuriseren de melk en draaien er roomijs van. In de zomer van acht uur tot in de vooravond." },
  { img: "afwerking", alt: "Saus met rood fruit gaat met de hand door een bak roomijs", pos: "70% 62%", titel: "Met de hand afgewerkt", tekst: "Fruit, saus en decoratie gaan er bak per bak door." },
  { img: "m-lik", alt: "Jongen likt aan zijn ijsje", pos: "50% 45%", titel: "En dan is het aan jou", tekst: "Vers uit de toog op de Albert I laan, in een hoorntje of een potje." },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <picture>
          <source media="(max-width:640px)" srcSet="/media/hero-zomer.jpg" />
          <img src="/media/hero-lucht.jpg" alt="Hoorntje met twee bollen en een wafeltje van St. Catherine, tegen een blauwe lucht" fetchPriority="high" />
        </picture>
        <div className="t">
          <div>
            <h1>Vers roomijs uit Nieuwpoort</h1>
            <p>Al drie generaties gemaakt met melk van een boerderij in de buurt.</p>
          </div>
          <div className="row">
            <Link className="btn" data-in="kerst" href="/kerstassortiment">
              Bestel je kersttaart
            </Link>
            <Link className="btn" data-in="zomer" href="/smaken-van-de-week">
              Smaken van vandaag
            </Link>
            <Link className="btn" data-in="jaar" href="/ijs">
              Onze smaken
            </Link>
            <Link className="btn white" href="/verhaal">
              Lees ons verhaal
            </Link>
          </div>
        </div>
      </section>

      <section className="cine fam">
        <div className="wrap">
          <figure className="scherm">
            <img src="/media/k-vader.jpg" alt="Patrick en Laszlo lachen samen aan de toog" />
          </figure>
          <div className="r">
            <h2>Drie generaties roomijs</h2>
            <div className="nu">
              <p className="q">‘Nu sta ik mijn plaats af aan de derde generatie: Laszlo, Gregory en Charlotte, mijn dochter.’</p>
              <p>Patrick Willaert, tweede generatie</p>
              <Link className="btn white" href="/verhaal">
                Lees ons verhaal
              </Link>
            </div>
            <ul className="cijfers">
              {CIJFERS.map(([n, t]) => (
                <li key={n}>
                  <b>{n}</b>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <KerstStrip />

      <TodayFlavours />

      <section className="wave">
        <div className="wrap">
          <div className="mid">
            <h2>Van koe tot hoorntje</h2>
            <p>Zo maken we ons roomijs, in vier stappen.</p>
          </div>
          <div className="proc" data-prog>
            <svg className="ln-h" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={LINE_H} />
              <path className="on" d={LINE_H} />
            </svg>
            <svg className="ln-v" viewBox="0 0 134 100" preserveAspectRatio="none" aria-hidden="true">
              <path d={LINE_V} />
              <path className="on" d={LINE_V} />
            </svg>
            <ol>
              {STEPS.map((s, i) => (
                <li key={s.img}>
                  <span className="ph">
                    <img src={`/media/${s.img}.jpg`} alt={s.alt} loading="lazy" style={{ objectPosition: s.pos }} />
                    <b>{i + 1}</b>
                  </span>
                  <div>
                    <h3>{s.titel}</h3>
                    <p>{s.tekst}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="toog">
        <img src="/media/k-toog.jpg" alt="Klanten staan aan te schuiven voor de ijstoog van St. Catherine" loading="lazy" />
        <div>
          <blockquote>‘Toen deden ze op één zomer wat er nu op één dag gedraaid wordt.’</blockquote>
          <p>Patrick Willaert, tweede generatie</p>
          <Link className="btn white" href="/verhaal">
            Lees ons verhaal
          </Link>
        </div>
      </section>

      <section className="sec">
        <div className="breed">
          <div className="zt">
            <div>
              <h2>Onze zomers</h2>
              <p>Van het strand tot aan onze toog, in foto’s.</p>
            </div>
            <Link className="btn" href="/onze-zomers">
              Bekijk alle foto’s
            </Link>
          </div>
          <Tetris data={TET_HOME} />
        </div>
      </section>

      <section className="sec wrap">
        <div className="visit">
          <div>
            <h2>Kom langs</h2>
            <dl className="facts">
              <div data-in="zomer">
                <dt>Elke dag open</dt>
                <dd>Van 11.30 tot 22.30 uur, tot en met 31 augustus</dd>
              </div>
              <div data-in="kerst jaar">
                <dt>Open in elke vakantie</dt>
                <dd>Vanaf de paasvakantie elke dag, afhankelijk van het weer</dd>
              </div>
              <div>
                <dt>Albert I laan 185, Nieuwpoort</dt>
                <dd>
                  <a href={SITE.route} target="_blank" rel="noopener">
                    Bekijk de route
                  </a>
                </dd>
              </div>
              <div>
                <dt>{SITE.tel}</dt>
                <dd>Bellen of WhatsApp</dd>
              </div>
            </dl>
            <Link className="btn" href="/contact">
              Stel een vraag
            </Link>
          </div>
          <figure>
            <img src="/media/gevel.jpg" alt="Klanten onder de rode luifel van St. Catherine" loading="lazy" />
          </figure>
        </div>
      </section>
    </>
  );
}
