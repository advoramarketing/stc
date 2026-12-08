# Open punten

## Nodig voor de site live kan
- **Mails aanzetten.** Bestelling en contact versturen via Resend (`lib/mail.ts`). Nog te doen:
  account bij resend.com, domein st-catherine.be daar bevestigen (DNS bij one.com, de bestaande
  Outlook-records laten staan) en `RESEND_API_KEY` in Vercel zetten. Zonder sleutel krijgt de
  klant online een foutmelding met het telefoonnummer.
- Bestellingen worden nergens bewaard, enkel gemaild. Er is geen online betaling.
- **Beheerscherm online zetten.** In Vercel: `ADMIN_PASSWORD` instellen en onder Storage een
  Upstash Redis-database koppelen. Zonder database toont de site de beginwaarden en lukt opslaan niet.
- **Echte gegevens invullen via /admin:** de weeksmaken zijn nog verzonnen en de prijzen zijn die van zomer 2025.
- **Domein** bevestigen: `metadataBase` in `app/layout.tsx` staat op www.st-catherine.be.

## Later
- Foto's verkleinen en als WebP aanbieden (nu de JPG's uit het ontwerp).
- Privacyverklaring en cookiebeleid.
- Afhaaldagen beperken tot dagen waarop de zaak open is, en een einddatum voor kerstbestellingen.
