# crypto-care-ui

Real-time cryptocurrency dashboard built with Next.js 16 (App Router), React 19 and Ant Design.
Live market data comes from the public CoinGecko API and crypto headlines from public RSS feeds.
Login is optional — every market view works as a guest.

## Requirements

- **Node.js 26 LTS** — pinned in `.nvmrc` and `.node-version` (tested with `26.15.1`)
- **npm 11+** (ships with Node 26)

If you use nvm, fnm, Volta or asdf, switch to the pinned version from the project root
(for example `nvm use` or `fnm use`). The `engines` field in `package.json` warns if you
install dependencies with an older Node.js release.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to `/dashboard`.

## Scripts

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the development server                 |
| `npm run build`     | Create an optimized production build         |
| `npm start`         | Serve the production build                   |
| `npm run typecheck` | Run the TypeScript compiler without emitting |

## Configuration

- `NEXT_PUBLIC_API_URL` — optional URL of the account/subscription backend (defaults to
  `http://localhost:8000`). The app works without it; plans fall back to built-in tiers and
  the dashboard, screener, news and watchlist stay fully usable.
