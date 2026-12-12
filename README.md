# Solana Launch Survival

**One-line pitch:** Which new Solana tokens actually survive? An analytics dashboard tracking launchpad survival, sector rotation, biggest movers and new pools — powered by CoinGecko.

Built 12–15 Dec 2026 for the **Long Tail hackathon (CoinGecko API × Superteam, Solana)** — **Analytics, Data & Media** track.

- Team: [@VoVan75698](https://x.com/VoVan75698) on X
- Superteam Earn: [chui](https://superteam.fun/earn/t/yellow-decisive-41) — based in Vietnam
- Submission deadline: **15 Dec 2026, 23:59 UTC** via Superteam Earn → Long Tail → Analytics track → “Submit Now”

## What it does

- **Live Solana token list** — price, 24h / 7d change, 24h volume, market cap (CoinGecko Markets, Solana ecosystem).
- **Launch survival by launchpad / DEX** — pools grouped by DEX from CoinGecko Onchain. A pool is “alive” when liquidity ≥ $5,000 and it had ≥ 1 trade in the last 24h. 7-day survival = alive ÷ pools created ≥ 7 days ago; 30-day = alive ÷ pools created ≥ 30 days ago. Cohort sizes (*n*) are shown so small samples are judged honestly.
- **Sector rotation** — average 24h change and volume share by sector (DeFi, Meme, AI, DePIN, Gaming, Payments, Infrastructure, Other).
- **Biggest movers (24h)** and **notable new pools** (newest Solana pools with liquidity, volume, 24h change).
- **Search by token address** — CoinGecko Onchain `GET /onchain/networks/solana/tokens/{address}`, plus name/symbol search.

## How CoinGecko API is used (core data source)

All market and onchain data comes from the CoinGecko API — it is not a side feature, the whole dashboard is built on it:

| Endpoint | Used for |
|---|---|
| `GET /coins/markets?category=solana-ecosystem&price_change_percentage=24h,7d` | Token list, prices, movers, sector rotation |
| `GET /onchain/networks/solana/new_pools` | Newest pools, survival cohorts |
| `GET /onchain/networks/solana/trending_pools` | Extra pool cohort data |
| `GET /onchain/networks/solana/tokens/{address}` | Search by Solana address |
| `GET /onchain/search?query=…` | Search by name / symbol |

No API key is required for the public endpoints. If the API rate-limits or is unreachable, the app shows **clearly-labelled sample data** with a banner — sample figures are never presented as live.

## How Solana is used

- Every query is scoped to the **Solana** network (`solana` network id in CoinGecko Onchain).
- Pools and tokens are Solana addresses; survival is measured on Solana DEXes (Raydium, Orca, Pump.fun, …).
- No wallet is required to view the dashboard (wallet connect is intentionally not a gate).

## API key (optional, never committed)

The user obtained a free CoinGecko **Analyst** key for this hackathon (12 Dec 2026, tested working against the Pro API). The app supports it, but the key is **never in this repo**:

1. Copy `.env.example` → `.env` (gitignored) and set `COINGECKO_API_KEY=…`, **or**
2. Create `config.local.js` (gitignored) with `window.LONGTAIL_CONFIG = { COINGECKO_API_KEY: "…" };` — loaded after `config.js` if present.

When a key is set, the app uses the Pro base `https://pro-api.coingecko.com/api/v3` with header `x-cg-pro-api-key`; otherwise it uses the public `https://api.coingecko.com/api/v3`. `config.js` ships with an empty key placeholder only. **Do not paste a real key into `config.js`, the README, or any committed file.**

## Run locally

No build step, no dependencies — plain HTML/CSS/JS:

```bash
# from this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

Or open `index.html` directly in a browser (note: `fetch()` to CoinGecko needs http(s), so the local server above is the reliable way).

## Files

- `index.html` — dashboard page
- `styles.css` — dark crypto-dashboard styling
- `app.js` — all data fetching, survival/sector/movers logic, search
- `config.js` — runtime config, empty API-key placeholder only
- `sample-data.js` — clearly-labelled fallback sample data
- `.env.example` / `.gitignore` — key stays out of git

## What is still missing for submission

- [ ] Live hosted link (deploy this folder to a static host, e.g. Vercel / Netlify / GitHub Pages)
- [x] Demo video (≤ 3 min) showing the core end-to-end flow — `demo-video.mp4`, 1m 40s, English narration + captions (upload to YouTube for the submission form)
- [ ] CoinGecko Analyst API key in the deployed environment (optional; public API works without it)
- [ ] Public GitHub repo created from this folder (do not include `.env` / `config.local.js`)
- [ ] Submit on Superteam Earn before 15 Dec 2026, 23:59 UTC

*Analytics tool only — not investment advice.*
