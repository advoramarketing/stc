import type { Metadata } from "next";
import { SITE } from "@/lib/data";
import { getSettings } from "@/lib/store";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Openingsuren, adres en telefoon van St. Catherine in Nieuwpoort. Stel je vraag over allergieën, een feest, een grote bestelling of een studentenjob.",
};

const en = (l: string[]) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} en ${l[l.length - 1]}` : l[0] || "").toLowerCase();

export default async function Page() {
  const s = await getSettings();
  return (
    <div className="page wrap">
      <div className="intro">
        <h1>Contact</h1>
        <p className="lead">Een vraag over allergieën, een feest of een grote bestelling? Of wil je bij ons werken als jobstudent? Laat het weten.</p>
      </div>
      <div className="cols">
        <ContactForm />
        <div className="panel">
          <dl className="facts">
            <div>
              <dt>1 juli tot en met 31 augustus</dt>
              <dd>Elke dag van 11.30 tot 22.30 uur</dd>
            </div>
            <div>
              <dt>Vanaf de paasvakantie</dt>
              <dd>Elke dag, afhankelijk van het weer</dd>
            </div>
            <div>
              <dt>Rest van het jaar</dt>
              <dd>Open in elke vakantie</dd>
            </div>
            <div>
              <dt>Adres</dt>
              <dd>
                {SITE.straat}, {SITE.gemeente}
              </dd>
            </div>
            <div>
              <dt>Telefoon en WhatsApp</dt>
              <dd>
                <a href={SITE.telLink}>{SITE.tel}</a>
              </dd>
            </div>
            <div>
              <dt>E-mail</dt>
              <dd>
                <a href={`mailto:${SITE.mail}`}>{SITE.mail}</a>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <section className="faq sec">
        <h2>Goed om te weten</h2>
        <div>
          <details open>
            <summary>Wanneer zijn jullie open?</summary>
            <p>Vanaf de paasvakantie zijn we in elke vakantie open, afhankelijk van het weer. In juli en augustus elke dag van 11.30 tot 22.30 uur.</p>
          </details>
          <details data-in="kerst">
            <summary>Waar haal ik mijn kersttaart af?</summary>
            <p>In onze zaak op de Albert I laan 185 in Nieuwpoort. Je kiest de dag bij je bestelling.</p>
          </details>
          <details data-in="kerst">
            <summary>Welke taart neem ik voor twaalf personen?</summary>
            <p>Twee taarten voor 6 personen, of drie voor 4 personen. Dan heb je meteen meer smaken op tafel.</p>
          </details>
          {s.sorbet.length > 0 && (
            <details>
              <summary>Hebben jullie ijs zonder lactose?</summary>
              <p>Ja, onze sorbets: {en(s.sorbet)}.</p>
            </details>
          )}
          <details>
            <summary>Kan ik ijs meenemen naar huis?</summary>
            <p>Dat kan, per halve liter of per liter. De prijzen vind je op de pagina IJs en prijzen.</p>
          </details>
        </div>
      </section>
    </div>
  );
}
