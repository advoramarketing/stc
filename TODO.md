# Open punten

## Nodig voor de site live kan
- **Volledige video's.** De acht lange video's (`v-*.mp4` en `gregory.mp4`, samen 70 MB) zitten niet in de repo.
  Host ze (bv. Bunny) en zet `NEXT_PUBLIC_VIDEO_BASE` op die map, of leg ze in `public/media/`.
  Tot dan opent de grote speler zonder beeld. De korte stille voorproefjes werken wel.
- **Formulieren versturen niets.** Bestelling en contact tonen de mail alleen op het scherm.
  Aansluiten op een maildienst, met kopie naar de klant bij een bestelling.
- **Smaken van de week zijn verzonnen** (`WEEK` in `lib/data.ts`). Er is nog geen beheerscherm.
- **Prijzen van zomer 2025**, nog te bevestigen (`app/ijs/page.tsx`). Taartprijzen staan in `SIZES` in `lib/data.ts`.
- **Voorbeeldschakelaars weghalen:** "Toon de site in kerst / zomer / rest van het jaar" in de voet
  (`components/Chrome.tsx`) en de dagkiezer op het weekbord (`components/Week.tsx`).
- **Domein** bevestigen: `metadataBase` in `app/layout.tsx` staat op www.st-catherine.be.

## Later
- Foto's verkleinen en als WebP aanbieden (nu de JPG's uit het ontwerp).
- Privacyverklaring en cookiebeleid.
- Afhaaldagen beperken tot dagen waarop de zaak open is, en een einddatum voor kerstbestellingen.
