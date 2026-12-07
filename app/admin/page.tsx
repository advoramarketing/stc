import type { Metadata } from "next";
import { hasPassword, isAdmin } from "@/lib/auth";
import { getSettings, storeInfo } from "@/lib/store";
import { AdminForm } from "@/components/admin/AdminForm";
import { Login } from "@/components/admin/Login";

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };

export default async function Page() {
  if (!(await isAdmin())) return <Login klaar={hasPassword()} />;
  return <AdminForm start={await getSettings()} opslag={storeInfo()} />;
}
