import type { Metadata } from "next";
import { WeekBoard } from "@/components/Week";

export const metadata: Metadata = {
  title: "Smaken van de week",
  description: "In juli en augustus staan er elke dag twee andere roomijssmaken en een sorbet in de toog, naast onze vaste smaken.",
};

export default function Page() {
  return (
    <div className="page wrap">
      <WeekBoard />
    </div>
  );
}
