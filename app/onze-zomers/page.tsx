import type { Metadata } from "next";
import { TET_ZOMERS } from "@/lib/generated/tetris";
import { Tetris } from "@/components/Tetris";

export const metadata: Metadata = {
  title: "Onze zomers",
  description: "Foto's van de zomer bij St. Catherine in Nieuwpoort, van het strand tot aan onze toog.",
};

export default function Page() {
  return (
    <div className="page zo">
      <div className="breed">
        <div className="intro mid">
          <h1>Onze zomers</h1>
          <p>Van het strand tot aan onze toog. Klik op een foto om ze groot te zien.</p>
        </div>
        <Tetris data={TET_ZOMERS} label="Foto’s van de zomer" />
      </div>
    </div>
  );
}
