# St. Catherine

Website van ijssalon St. Catherine in Nieuwpoort. Next.js (App Router), gewone CSS.

```bash
npm install
npm run dev      # http://localhost:3005
```

- `design/index.html` is het goedgekeurde ontwerp ("De luifel"). `npm run extract` haalt daaruit
  `app/design.css`, de vormen van de fotoblokken en de twee fotomozaïeken (`lib/generated/`).
- `lib/data.ts` bevat de vaste gegevens van de zaak (adres, telefoon). Prijzen en smaken komen uit het beheerscherm.
- Het ontwerp bevatte video's; die zijn op vraag van de klant weggelaten en vervangen door foto's en tekst.
- Het seizoen (zomer, kerst, rest van het jaar) volgt de datum in België en bepaalt wat zichtbaar is
  via `data-in` op de elementen.
- Open punten staan in `TODO.md`.

## Beheerscherm

Op `/admin` past de zaak zelf de versie van de site (winter of zomer), de taarten en hun prijzen,
de vaste smaken, de smaken van de week en de prijslijst aan. Na het bewaren worden alle pagina's ververst.

- Inloggen gaat met één wachtwoord: `ADMIN_PASSWORD` (minstens 8 tekens). Lokaal staat het in `.env.local`.
- De instellingen staan online in een Upstash Redis-database (Vercel > Storage), lokaal in `.data/settings.json`.
  Zie `.env.example`.
- Vorm, beginwaarden en controle van de instellingen: `lib/settings.ts`.
