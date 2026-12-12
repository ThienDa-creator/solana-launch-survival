# Long Tail Hackathon — Submission (Analytics, Data & Media track)

**Track:** Analytics, Data & Media
**Listing:** https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data
**Deadline:** 15 Dec 2026, 23:59 UTC — submit via "Submit Now" on the track listing
**Team:** @VoVan75698 on X · Superteam Earn: chui (https://superteam.fun/earn/t/yellow-decisive-41)

## Project name and one-line pitch

**Solana Launch Survival** — Which new Solana tokens actually survive? An analytics dashboard tracking launchpad survival, sector rotation, biggest movers and new pools — powered by CoinGecko.

## Link to Your Submission (live app)

- Live app: _paste the deployed link here (e.g. the hosted "Solana Launch Survival" page / GitHub Pages / Vercel URL)_
- Public GitHub repository: https://github.com/ThienDa-creator/solana-launch-survival
  (create the public repo from `~/workspace/long-tail-analytics/`, then update this link)

## Demo video (up to 3 min)

- File: `demo-video.mp4` in the repo folder (~2 min, English narration + on-screen captions)
- Upload it to YouTube as Public/Unlisted, then paste the link in the submission form.

## What role does the CoinGecko API play in your project?

CoinGecko API is the core data source — the whole dashboard is built on it, not a side feature:

- `GET /coins/markets?category=solana-ecosystem&price_change_percentage=24h,7d` — live token list (price, 24h/7d change, volume, market cap), biggest movers, sector rotation.
- `GET /onchain/networks/solana/new_pools` and `trending_pools` — newest pools and pool cohorts behind the launch-survival table (pool age, liquidity, 24h volume, DEX).
- `GET /onchain/networks/solana/tokens/{address}` and `GET /onchain/search` — search by Solana address or name/symbol.
- No API key is needed for the public endpoints; the app also supports the free CoinGecko Analyst key (Pro base + `x-cg-pro-api-key` header) to raise rate limits. The key is never committed to the repo.
- If the API is unreachable or rate-limited, the app shows clearly-labelled sample data with a banner — sample figures are never presented as live.

## How does your project use Solana?

- Every query is scoped to the **Solana** network (`solana` network id in CoinGecko Onchain).
- All tokens and pools are Solana addresses; survival is measured on Solana DEXes (pump.fun, PumpSwap, Raydium, Meteora, …).
- A pool counts as "alive" when liquidity ≥ $5,000 and it had at least 1 trade in the last 24h. 7-day survival = share of pools created ≥ 7 days ago still alive; 30-day survival = same for ≥ 30 days ago. Cohort sizes (n) are shown so small samples are judged honestly.
- No wallet is required to view the dashboard — wallet connection is intentionally not a gate for an analytics product.

## Team members' X handles

- @VoVan75698

## Checklist before submitting

- [ ] Public GitHub repo created at https://github.com/ThienDa-creator/solana-launch-survival (push the committed folder; verify no `.env` / `config.local.js` / API key in it)
- [ ] Live app deployed and link pasted in "Link to Your Submission"
- [ ] Demo video uploaded to YouTube (Public) and link pasted in "Demo video"
- [ ] Confirm the checkbox: built during the hackathon, CoinGecko API integrated, ready for judging
- [ ] Submit before 15 Dec 2026, 23:59 UTC

_Analytics tool only — not investment advice._
