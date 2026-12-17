import type { Metadata } from "next";
import { hasPassword, isAdmin } from "@/lib/auth";
import { getSettings, storeInfo } from "@/lib/store";
import { AdminForm } from "@/components/admin/AdminForm";
import { Login } from "@/components/admin/Login";
import { Bestellingen } from "@/components/admin/Bestellingen";
import { type Bestelling, alleBestellingen } from "@/lib/orders";

/* Oude bestellingen ophalen uit Resend kan even duren. */
export const maxDuration = 120;

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await isAdmin())) return <Login klaar={hasPassword()} />;
  let lijst: Bestelling[] = [],
    fout: string | undefined;
  try {
    lijst = await alleBestellingen();
  } catch (e) {
    console.error("Bestellingen lezen mislukt:", e);
    fout = "De bestellingen konden niet geladen worden. Probeer het straks opnieuw, ze staan ook in de mailbox.";
  }
  return <AdminForm start={await getSettings()} opslag={storeInfo()} bestellingen={<Bestellingen start={lijst} fout={fout} />} />;
}
