# Open punten

## Nodig voor de site live kan
- **Formulieren versturen niets.** Bestelling en contact tonen de mail alleen op het scherm.
  Aansluiten op een maildienst, met kopie naar de klant bij een bestelling.
- **Beheerscherm online zetten.** In Vercel: `ADMIN_PASSWORD` instellen en onder Storage een
  Upstash Redis-database koppelen. Zonder database toont de site de beginwaarden en lukt opslaan niet.
- **Echte gegevens invullen via /admin:** de weeksmaken zijn nog verzonnen en de prijzen zijn die van zomer 2025.
- **Domein** bevestigen: `metadataBase` in `app/layout.tsx` staat op www.st-catherine.be.

## Later
- Foto's verkleinen en als WebP aanbieden (nu de JPG's uit het ontwerp).
- Privacyverklaring en cookiebeleid.
- Afhaaldagen beperken tot dagen waarop de zaak open is, en een einddatum voor kerstbestellingen.
