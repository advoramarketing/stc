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
const boot = `(function(){var l=location.pathname.replace(/\\/$/,'');if(l==='/kerstassortiment'||l==='/bestelling')document.body.classList.add('shop');if(l.indexOf('/admin')===0)document.body.classList.add('beheer')})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="nl-BE" className={`${fredoka.variable} ${nunito.variable}`}>
      {/* winter toont alles met data-in="kerst", zomer alles met data-in="zomer" */}
      <body data-season={settings.versie === "winter" ? "kerst" : "zomer"} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <defs dangerouslySetInnerHTML={{ __html: CLIP_DEFS }} />
        </svg>
        <a className="skip" href="#main">
          Naar de inhoud
        </a>
        <Providers settings={settings}>
          <Header />
          <ShopBar />
          <main id="main" tabIndex={-1} style={{ outline: "none" }}>
            {children}
          </main>
          <Footer />
          <Dialogs />
          <ScrollProgress />
          <MetaPixel />
        </Providers>
      </body>
    </html>
  );
}
