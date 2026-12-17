import type { Metadata } from "next";
import { SITE } from "@/lib/data";
import { CookiesLink } from "@/components/MetaPixel";

export const metadata: Metadata = {
  title: "Privacy en cookies",
  description: "Welke gegevens St. Catherine bewaart als je een kersttaart bestelt of een vraag stelt, en hoe we meten met de Meta Pixel.",
};

export default function Page() {
  return (
    <div className="page wrap last">
      <div className="intro">
        <h1>Privacy en cookies</h1>
        <p className="lead">Wat we bijhouden als je onze site gebruikt, waarom, en wat je daarover zelf kiest.</p>
      </div>
      <div className="privacy">
        <section>
          <h2>Wie zijn we</h2>
          <p>
            {SITE.naam}, {SITE.straat}, {SITE.gemeente}, btw {SITE.btw}. Voor alles over je gegevens mail je naar{" "}
            <a href={`mailto:${SITE.mail}`}>{SITE.mail}</a> of bel je {SITE.tel}.
          </p>
        </section>

        <section>
          <h2>Als je een taart bestelt</h2>
          <p>
            We vragen je naam, telefoonnummer en e-mailadres, je afhaaldag en eventueel een opmerking. Die hebben we nodig om je bestelling klaar te zetten, je een
            bevestiging te mailen en je te bellen als er iets is. De bestelling komt als mail bij ons binnen en staat ook in het beheer van onze website, waar alleen wij
            ze kunnen zien. We gebruiken ze niet voor reclame en geven ze aan niemand anders door.
          </p>
        </section>

        <section>
          <h2>Als je een vraag stelt</h2>
          <p>Via het contactformulier krijgen we je naam, e-mailadres, je vraag en, als je dat invult, je telefoonnummer. We gebruiken ze alleen om je te antwoorden.</p>
        </section>

        <section>
          <h2>Wie helpt ons daarbij</h2>
          <ul>
            <li>Vercel host onze website. Upstash bewaart de instellingen van de site en de bestellingen.</li>
            <li>Resend verstuurt de mails van bestellingen en vragen.</li>
            <li>Meta (Facebook en Instagram) krijgt alleen gegevens als je meten toestaat, zie hieronder.</li>
          </ul>
        </section>

        <section>
          <h2>Meten met de Meta Pixel</h2>
          <p>
            Bij je eerste bezoek vragen we of we mogen meten hoe je de site gebruikt. Kies je &lsquo;Dat mag&rsquo;, dan laden we de Meta Pixel. Die stuurt naar Meta welke
            pagina&apos;s en taarten je bekijkt, wat je in je mandje legt en of je een bestelling plaatst, met het bedrag. Meta zet daarvoor cookies. Zo zien we welke
            berichten op Facebook en Instagram mensen naar onze kersttaarten brengen, en tonen we die vooral aan wie ze interesseren.
          </p>
          <p>Kies je &lsquo;Nee, liever niet&rsquo;, dan gaat er niets naar Meta en werkt de site gewoon. Je naam, telefoonnummer of e-mailadres sturen we nooit naar Meta.</p>
          <p>
            Van gedacht veranderd? <CookiesLink label="Kies opnieuw" /> Je vindt dezelfde knop ook onderaan elke pagina. Meer over wat Meta met die gegevens doet lees je
            in het{" "}
            <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">
              privacybeleid van Meta
            </a>
            .
          </p>
        </section>

        <section>
          <h2>Wat je browser zelf onthoudt</h2>
          <p>Je mandje en je keuze over meten bewaren we in je eigen browser, zodat je ze niet kwijt bent als je de pagina sluit. Dat komt niet bij ons terecht.</p>
        </section>

        <section>
          <h2>Hoe lang</h2>
          <p>In het beheer van de website worden bestellingen twee maanden na de afhaaldag vanzelf gewist. Bestellingen en vragen in onze mailbox houden we bij zolang we ze nodig hebben om ze af te handelen, en daarna enkel zolang de wet dat vraagt voor onze boekhouding.</p>
        </section>

        <section>
          <h2>Jouw rechten</h2>
          <p>
            Je mag altijd vragen welke gegevens we van je hebben, ze laten aanpassen of laten wissen. Mail ons gewoon. Ben je niet tevreden over hoe we ermee omgaan, dan
            kan je terecht bij de{" "}
            <a href="https://www.gegevensbeschermingsautoriteit.be" target="_blank" rel="noopener">
              Gegevensbeschermingsautoriteit
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
