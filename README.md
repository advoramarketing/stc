# St. Catherine

Website van ijssalon St. Catherine in Nieuwpoort. Next.js (App Router), gewone CSS.

```bash
npm install
npm run dev      # http://localhost:3005
```

- `design/index.html` is het goedgekeurde ontwerp ("De luifel"). `npm run extract` haalt daaruit
  `app/design.css`, de vormen van de fotoblokken en de twee fotomozaïeken (`lib/generated/`).
- `lib/data.ts` bevat alle inhoud die kan wijzigen: taarten, prijzen, weeksmaken, video's, adres.
- Het seizoen (zomer, kerst, rest van het jaar) volgt de datum in België en bepaalt wat zichtbaar is
  via `data-in` op de elementen.
- Open punten staan in `TODO.md`.
