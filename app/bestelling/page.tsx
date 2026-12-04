import type { Metadata } from "next";
import { Order } from "@/components/Order";

export const metadata: Metadata = { title: "Je bestelling", robots: { index: false } };

export default function Page() {
  return (
    <div className="page wrap">
      <Order />
    </div>
  );
}
