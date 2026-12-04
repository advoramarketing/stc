import { SITE } from "@/lib/data";

/* Voorbeeld van de mail die de zaak krijgt. Zolang er geen verzending is aangesloten, tonen we ze op het scherm. */
export type Mail = { van: string; onderwerp: string; tekst: string };
export function MailPreview({ mail }: { mail: Mail }) {
  return (
    <div className="mail">
      <dl>
        <dt>Aan</dt>
        <dd>{SITE.mail}</dd>
        <dt>Antwoord aan</dt>
        <dd>{mail.van}</dd>
        <dt>Onderwerp</dt>
        <dd>{mail.onderwerp}</dd>
      </dl>
      <p>{mail.tekst}</p>
    </div>
  );
}
