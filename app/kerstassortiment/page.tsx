import type { Metadata } from "next";
import { Shop } from "@/components/Shop";

export const metadata: Metadata = {
  title: "Kersttaarten bestellen",
  description: "Negen ijstaarten voor 4, 6 of 8 personen, met de hand afgewerkt. Kies online en haal af bij St. Catherine in Nieuwpoort.",
};

export default function Page() {
  return <Shop />;
}
