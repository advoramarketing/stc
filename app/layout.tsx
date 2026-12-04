import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./design.css";
import "./globals.css";
import { CLIP_DEFS } from "@/lib/generated/clipdefs";
import { Providers } from "@/components/Providers";
import { Header, ShopBar, Footer } from "@/components/Chrome";
import { Dialogs } from "@/components/Dialogs";
import { ScrollProgress } from "@/components/ScrollProgress";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-fredoka", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--f-nunito", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.st-catherine.be"),
  title: { default: "St. Catherine, vers roomijs uit Nieuwpoort", template: "%s | St. Catherine Nieuwpoort" },
  description: "Ambachtelijk roomijs sinds 1958, al drie generaties gemaakt met melk van een boerderij in de buurt. Albert I laan 185, Nieuwpoort.",
  openGraph: { type: "website", locale: "nl_BE", siteName: "St. Catherine", images: ["/media/hero-lucht.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

/* Zet het seizoen en de winkelkleuren op <body> voor de eerste tekenbeurt, zodat er niets verspringt.
   Datum altijd in Belgische tijd. De keuze uit de voorbeeldschakelaar onderaan blijft tijdens het bezoek bewaard. */
const boot = `(function(){var b=document.body,s;try{s=sessionStorage.getItem('stc-seizoen')}catch(e){}if(!s){s='jaar';try{var p={};new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Brussels',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).forEach(function(x){p[x.type]=+x.value});var k=p.month*100+p.day;s=k>=701&&k<=831?'zomer':k>=1115?'kerst':'jaar'}catch(e){}}b.dataset.season=s;var l=location.pathname.replace(/\\/$/,'');if(l==='/kerstassortiment'||l==='/bestelling')b.classList.add('shop')})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl-BE" className={`${fredoka.variable} ${nunito.variable}`}>
      <body suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: CLIP_DEFS }} />
        </svg>
        <a className="skip" href="#main">
          Naar de inhoud
        </a>
        <Providers>
          <Header />
          <ShopBar />
          <main id="main" tabIndex={-1} style={{ outline: "none" }}>
            {children}
          </main>
          <Footer />
          <Dialogs />
          <ScrollProgress />
        </Providers>
      </body>
    </html>
  );
}
