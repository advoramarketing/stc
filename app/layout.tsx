import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import "./design.css";
import "./globals.css";
import { CLIP_DEFS } from "@/lib/generated/clipdefs";
import { Providers } from "@/components/Providers";
import { Header, ShopBar, Footer } from "@/components/Chrome";
import { Dialogs } from "@/components/Dialogs";
import { ScrollProgress } from "@/components/ScrollProgress";
import { MetaPixel } from "@/components/MetaPixel";
import { getSettings } from "@/lib/store";
import { seizoenVan } from "@/lib/settings";
import { belgianToday } from "@/lib/data";
import { Voorbeeld } from "@/components/Voorbeeld";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-fredoka", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--f-nunito", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.st-catherine.be"),
  title: { default: "St. Catherine, vers roomijs uit Nieuwpoort", template: "%s | St. Catherine Nieuwpoort" },
  description: "Ambachtelijk roomijs sinds 1958, al drie generaties gemaakt met melk van een boerderij in de buurt. Albert I laan 185, Nieuwpoort.",
  openGraph: { type: "website", locale: "nl_BE", siteName: "St. Catherine", images: ["/media/hero-lucht.jpg"] },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

/* Zet de winkelkleuren op <body> voor de eerste tekenbeurt, zodat er niets verspringt. */
const boot = `(function(){var l=location.pathname.replace(/\\/$/,'');if(document.body.dataset.season==='kerst'&&(l==='/kerstassortiment'||l==='/bestelling'))document.body.classList.add('shop');if(l.indexOf('/admin')===0)document.body.classList.add('beheer')})()`;

/* Elk uur opnieuw opbouwen, zodat de automatische stand op tijd van seizoen wisselt.
   In de browser springt de site ook zelf, voor wie de pagina openhoudt. */
export const revalidate = 3600;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const seizoen = seizoenVan(settings, belgianToday());
  return (
    <html lang="nl-BE" className={`${fredoka.variable} ${nunito.variable}`}>
      {/* Elk seizoen toont alleen wat data-in="kerst", "zomer" of "jaar" heeft, en alles zonder data-in. */}
      <body data-season={seizoen} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: CLIP_DEFS }} />
        </svg>
        <a className="skip" href="#main">
          Naar de inhoud
        </a>
        <Providers settings={settings} start={seizoen}>
          <Header />
          <ShopBar />
          <main id="main" tabIndex={-1} style={{ outline: "none" }}>
            {children}
          </main>
          <Footer />
          <Dialogs />
          <ScrollProgress />
          <MetaPixel />
          <Voorbeeld />
        </Providers>
      </body>
    </html>
  );
}
