# Ledgerlight

A payment operations control room. It reconciles payments, catches anomalies
and clears disputes. Every action that moves money needs a human approval.

All data is synthetic. Nothing here comes from a real company.

## Run it

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000. It redirects to `/dashboard`.

- `/dashboard` — key figures, pipeline, recent anomalies
- `/system` — the design tokens (palette, type, radii)
- `/cases`, `/ledger`, `/evals`, `/audit`, `/settings` — built in later sessions

## Checks

```bash
npm run typecheck
npm run build
```

## Where things live

| Path | What it holds |
| --- | --- |
| `app/globals.css` | every design token, dark and light |
| `lib/data/index.ts` | the only door into data; screens import from here |
| `lib/data/fixtures.ts` | the seeded synthetic world |
| `lib/data/types.ts` | the domain contract |
| `lib/format.ts` | money in paise, IST time |

Replace `lib/data` with API calls later. No screen needs to change.

## Money rules

- Amounts are integer paise. Never floats.
- The demo clock is fixed at 11 Dec 2026, 10:30 IST. Screenshots repeat.
- The seed is `20261211`. The same data comes back every run.
