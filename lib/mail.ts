import "server-only";
import { SITE } from "./data";

/* Mails gaan via Resend (resend.com). Nodig in de omgeving:
   RESEND_API_KEY  de sleutel van het Resend-account
   MAIL_FROM       afzender, op een domein dat bij Resend bevestigd is
   ORDER_TO        waar bestellingen en vragen toekomen (standaard het adres van de zaak)
   Zonder sleutel wordt er lokaal niets verstuurd: de mail komt dan in het serverlog. */
const KEY = process.env.RESEND_API_KEY || "";
const FROM = process.env.MAIL_FROM || `St. Catherine <bestelling@st-catherine.be>`;
export const SHOP_TO = process.env.ORDER_TO || SITE.mail;
export const mailReady = () => !!KEY;

export type Mail = { to: string; subject: string; text: string; html: string; replyTo?: string };

export async function sendMail(m: Mail): Promise<{ ok: boolean; fout?: string }> {
  if (!KEY) {
    if (process.env.NODE_ENV === "production") return { ok: false, fout: "De mailverzending is nog niet ingesteld." };
    console.log(`\n[mail, niet verstuurd: geen RESEND_API_KEY]\nAan: ${m.to}\nAntwoord aan: ${m.replyTo || "-"}\nOnderwerp: ${m.subject}\n\n${m.text}\n`);
    return { ok: true };
  }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [m.to], subject: m.subject, text: m.text, html: m.html, reply_to: m.replyTo }),
      cache: "no-store",
    });
    if (r.ok) return { ok: true };
    console.error("Mail niet verstuurd:", r.status, await r.text());
    return { ok: false, fout: "De mail kon niet verstuurd worden." };
  } catch (e) {
    console.error("Mail niet verstuurd:", e);
    return { ok: false, fout: "De mail kon niet verstuurd worden." };
  }
}

/* ---------- opmaak ---------- */
export const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const ROOD = "#b3262b",
  INKT = "#2d1815",
  ZACHT = "#6f5650";

/* Eén eenvoudige mailopmaak in de kleuren van de site. `inhoud` is al veilige HTML. */
export function layout(titel: string, inhoud: string) {
  return `<!doctype html><html lang="nl"><body style="margin:0;padding:0;background:#fffaf3;font-family:Arial,Helvetica,sans-serif;color:${INKT};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fffaf3;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;">
<tr><td style="background:${ROOD};padding:22px 28px;color:#ffffff;font-size:20px;font-weight:bold;">St. Catherine</td></tr>
<tr><td style="padding:28px;font-size:16px;line-height:1.55;">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.25;color:${INKT};">${esc(titel)}</h1>
${inhoud}
</td></tr>
<tr><td style="padding:18px 28px 26px;border-top:1px solid #eedfd1;font-size:14px;line-height:1.5;color:${ZACHT};">
${esc(SITE.naam)}, ${esc(SITE.straat)}, ${esc(SITE.gemeente)}<br>${esc(SITE.tel)} &middot; ${esc(SITE.mail)}
</td></tr></table></td></tr></table></body></html>`;
}
export const p = (t: string) => `<p style="margin:0 0 14px;">${esc(t).replace(/\n/g, "<br>")}</p>`;
/* Tabel met links een omschrijving en rechts een waarde. */
export function tabel(rijen: [string, string][], laatsteVet = false) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;font-size:16px;">${rijen
    .map(([a, b], i) => {
      const vet = laatsteVet && i === rijen.length - 1;
      return `<tr><td style="padding:9px 0;border-top:1px solid #eedfd1;${vet ? "font-weight:bold;" : ""}">${esc(a)}</td><td align="right" style="padding:9px 0 9px 16px;border-top:1px solid #eedfd1;white-space:nowrap;${vet ? "font-weight:bold;" : ""}">${esc(b)}</td></tr>`;
    })
    .join("")}</table>`;
}
