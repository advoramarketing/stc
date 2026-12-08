"use server";
import { SITE } from "@/lib/data";
import { SHOP_TO, layout, p, sendMail, tabel } from "@/lib/mail";

export type QuestionInput = { naam: string; mail: string; tel: string; onderwerp: string; vraag: string; website?: string };
const kort = (v: unknown, max: number) => (typeof v === "string" ? v : "").replace(/[\r\n\t]+/g, " ").trim().slice(0, max);
const MAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/* Stuurt een vraag van het contactformulier naar de zaak. */
export async function sendQuestion(input: QuestionInput): Promise<{ ok: boolean; fout?: string }> {
  if (kort(input?.website, 200)) return { ok: true };
  const naam = kort(input?.naam, 80),
    mail = kort(input?.mail, 120).toLowerCase(),
    tel = kort(input?.tel, 30),
    onderwerp = kort(input?.onderwerp, 60) || "Vraag",
    vraag = (typeof input?.vraag === "string" ? input.vraag : "").trim().slice(0, 3000);
  if (naam.length < 2) return { ok: false, fout: "Vul je naam in." };
  if (!MAIL.test(mail)) return { ok: false, fout: "Vul een geldig e-mailadres in." };
  if (vraag.length < 5) return { ok: false, fout: "Schrijf je vraag in het tekstvak." };
  const wie: [string, string][] = [["Naam", naam], ["E-mail", mail], ...(tel ? ([["Telefoon", tel]] as [string, string][]) : [])];
  const r = await sendMail({
    to: SHOP_TO,
    replyTo: mail,
    subject: `${onderwerp}: vraag van ${naam}`,
    text: `${vraag}\n\n${wie.map(([a, b]) => `${a}: ${b}`).join("\n")}`,
    html: layout(onderwerp, p(vraag) + tabel(wie) + p("Antwoord op deze mail om te reageren.")),
  });
  return r.ok ? { ok: true } : { ok: false, fout: `Je vraag kon niet verstuurd worden. Probeer het opnieuw of bel ons op ${SITE.tel}.` };
}
