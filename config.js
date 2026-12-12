/* Runtime config for Solana Launch Survival.
   NEVER put a real CoinGecko API key in this file or in the repo.
   - Local testing: copy .env.example to .env and put the key there,
     OR create config.local.js (gitignored) with the same shape.
   - The app reads window.LONGTAIL_CONFIG.COINGECKO_API_KEY; an empty
     string means "use the free public API, no key".
   - The user enters the key themselves at runtime; it is never committed. */
window.LONGTAIL_CONFIG = window.LONGTAIL_CONFIG || {
  COINGECKO_API_KEY: ""
};
