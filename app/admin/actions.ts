"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, isAdmin, startSession } from "@/lib/auth";
import { sanitize } from "@/lib/settings";
import { saveSettings } from "@/lib/store";
import { zetAfgehaald } from "@/lib/orders";
import { type ImportResultaat, importeerUitResend } from "@/lib/resendImport";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  if (!checkPassword(String(form.get("wachtwoord") || ""))) {
    /* Rem op gokken. */
    await new Promise((r) => setTimeout(r, 800));
    return "Dat wachtwoord klopt niet.";
  }
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function save(draft: unknown): Promise<{ ok: boolean; fout?: string }> {
  if (!(await isAdmin())) return { ok: false, fout: "Je bent niet meer ingelogd. Herlaad de pagina en log opnieuw in." };
  try {
    await saveSettings(sanitize(draft));
  } catch (e) {
    return { ok: false, fout: e instanceof Error ? e.message : "Opslaan is mislukt." };
  }
  /* Alle pagina's opnieuw opbouwen met de nieuwe gegevens. */
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function afgehaald(nummer: unknown, v: unknown): Promise<boolean> {
  if (!(await isAdmin()) || typeof nummer !== "string" || !/^\d{6}-\d{4}$/.test(nummer)) return false;
  try {
    return await zetAfgehaald(nummer, v === true);
  } catch {
    return false;
  }
}

export async function importeer(): Promise<ImportResultaat> {
  if (!(await isAdmin())) return { ok: false, fout: "Je bent niet meer ingelogd. Herlaad de pagina en log opnieuw in." };
  try {
    return await importeerUitResend();
  } catch (e) {
    console.error("Import uit Resend mislukt:", e);
    return { ok: false, fout: "Ophalen is mislukt. Probeer het straks opnieuw." };
  }
}
