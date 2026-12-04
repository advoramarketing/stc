import type { Metadata } from "next";
import { Carousel } from "@/components/Carousel";
import { Icon } from "@/components/Icon";
import { VidButton } from "@/components/Providers";

export const metadata: Metadata = {
  title: "Ons verhaal",
  description: "Van een melkronde in 1958 tot de derde generatie vandaag: het verhaal van de familie Willaert en hun roomijs in Nieuwpoort.",
};

const Vb = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <VidButton id={id} className="vb">
    <i>
      <Icon name="play" />
    </i>
    {children}
  </VidButton>
);

export default function Page() {
  return (
    <div className="page">
      <div className="wrap">
        <div className="vop">
          <figure>
            <img src="/media/k-vader.jpg" alt="Patrick en Laszlo lachen samen aan de toog" />
          </figure>
          <div>
            <h1>‘Ik ga er iets bij doen om het nog beter te maken’</h1>
            <p className="lead">Dat zei de grootvader van Patrick Willaert toen hij op zijn melkronde ijs proefde. Vandaag draait de derde generatie het roomijs.</p>
          </div>
        </div>
        <ol className="years rich" data-prog>
          <li>
            <div>
              <b>1958</b>
              <h2>Het begon met een melkronde</h2>
              <p className="q">‘Tijdens de melkronde was er iemand die ijs maakte. Hij proefde ervan en zei: ik ga dat toch eens zelf proberen te maken.’</p>
              <p>Patricks grootvader werd vlak na de oorlog melkboer. Eind jaren vijftig opende de familie een kleine ijssalon in Nieuwpoort.</p>
              <Vb id="ontstaan">Patrick vertelt, 1 min 11</Vb>
            </div>
            <img src="/media/w-ontstaan.jpg" alt="Patrick Willaert met de zee op de achtergrond" loading="lazy" />
          </li>
          <li>
            <div>
              <b>1985</b>
              <h2>Patrick neemt over</h2>
              <p className="q">‘Ik heb eerst moeten zagen, want oorspronkelijk wilden mijn ouders dat niet. Dus ik bleef maar zagen, ieder jaar, en dan is het toch gelukt.’</p>
              <p>Hij ging naar acht soorten. Intussen zijn het er meer dan twintig.</p>
              <Vb id="evolutie">Van vroeger naar nu, 1 min 09</Vb>
            </div>
            <img src="/media/s-toog2.jpg" alt="Bakken roomijs in de toog" loading="lazy" />
          </li>
          <li>
            <div>
              <b>1994</b>
              <h2>Ann komt erbij</h2>
              <p>Patrick en zijn echtgenote Ann bouwen samen verder aan het roomijs, de wafels en de kerstbûches.</p>
            </div>
            <img src="/media/k-wafel.jpg" alt="Luikse wafels op het rooster" loading="lazy" />
          </li>
          <li>
            <div>
              <b>Vandaag</b>
              <h2>De derde generatie</h2>
              <p className="q">‘Nu sta ik mijn plaats af aan de derde generatie: Laszlo, Gregory en Charlotte, mijn dochter.’</p>
              <p>In de zomer draaien ze roomijs van acht uur ’s morgens tot in de vooravond.</p>
              <Vb id="generatie">Laszlo over de overname, 46 sec</Vb>
            </div>
            <img src="/media/k-maak.jpg" alt="Laszlo maakt roomijs in het atelier" loading="lazy" />
          </li>
        </ol>
        <div className="sec">
          <div className="band">
            <div className="t">
              <h2>Melk van Bjorn</h2>
              <p className="q">‘Het is een puur vers product, dat is het simpelste.’</p>
              <p>Bjorn Verstraete melkt 120 koeien in Nieuwpoort. Gregory stuurt een berichtje, en twee tot drie keer per week komt er verse melk. Er zit niemand tussen.</p>
              <VidButton id="hoeve" className="btn white">
                Bekijk de video
              </VidButton>
            </div>
            <img src="/media/p-koe.jpg" alt="Koe in de stal van boerderij Verstraete" loading="lazy" style={{ objectPosition: "50% 30%", height: "100%", minHeight: 380 }} />
          </div>
        </div>
      </div>
      <section className="vidsec">
        <div className="mid wrap">
          <h2>Alle video’s</h2>
        </div>
        <Carousel />
      </section>
    </div>
  );
}
