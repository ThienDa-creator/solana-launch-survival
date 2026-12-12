/* SAMPLE DATA ONLY — used when the CoinGecko API is unavailable or
   rate-limited. The app always shows a banner when this is in use.
   None of these figures are live market data. */
window.SAMPLE_DATA = {
  markets: [
    { id: "solana", symbol: "sol", name: "Solana", image: "", current_price: 142.30, price_change_percentage_24h: 2.4, price_change_percentage_7d_in_currency: -3.1, total_volume: 2850000000, market_cap: 74200000000 },
    { id: "sample-meme", symbol: "smpl", name: "Sample Meme", image: "", current_price: 0.0123, price_change_percentage_24h: 18.7, price_change_percentage_7d_in_currency: 42.0, total_volume: 12400000, market_cap: 12300000 },
    { id: "sample-defi", symbol: "sdef", name: "Sample DeFi", image: "", current_price: 4.56, price_change_percentage_24h: -5.2, price_change_percentage_7d_in_currency: -11.4, total_volume: 8200000, market_cap: 45600000 },
    { id: "sample-ai", symbol: "sai", name: "Sample AI", image: "", current_price: 0.87, price_change_percentage_24h: 9.1, price_change_percentage_7d_in_currency: 6.3, total_volume: 5400000, market_cap: 8700000 },
    { id: "sample-depin", symbol: "sdpn", name: "Sample DePIN", image: "", current_price: 2.10, price_change_percentage_24h: -1.2, price_change_percentage_7d_in_currency: 2.0, total_volume: 3100000, market_cap: 21000000 }
  ],
  pools: [
    { id: "sample-pool-1", attributes: { name: "SMPL / SOL", address: "SamplePool1111111111111111111111111111111111", pool_created_at: "2026-12-05T10:00:00Z", reserve_in_usd: 48200, volume_usd: { h24: 9100 }, price_change_percentage: { h24: 12.4 }, transactions: { h24: { buys: 84, sells: 61 } } }, relationships: { dex: { data: { id: "raydium" } } } },
    { id: "sample-pool-2", attributes: { name: "SDEF / USDC", address: "SamplePool2222222222222222222222222222222222", pool_created_at: "2026-11-20T08:00:00Z", reserve_in_usd: 128000, volume_usd: { h24: 22000 }, price_change_percentage: { h24: -3.1 }, transactions: { h24: { buys: 40, sells: 52 } } }, relationships: { dex: { data: { id: "orca" } } } },
    { id: "sample-pool-3", attributes: { name: "SAI / SOL", address: "SamplePool3333333333333333333333333333333333", pool_created_at: "2026-12-10T14:00:00Z", reserve_in_usd: 3200, volume_usd: { h24: 120 }, price_change_percentage: { h24: -18.9 }, transactions: { h24: { buys: 3, sells: 9 } } }, relationships: { dex: { data: { id: "pump-fun" } } } },
    { id: "sample-pool-4", attributes: { name: "SDPN / SOL", address: "SamplePool4444444444444444444444444444444444", pool_created_at: "2026-11-02T09:00:00Z", reserve_in_usd: 96000, volume_usd: { h24: 15000 }, price_change_percentage: { h24: 4.2 }, transactions: { h24: { buys: 66, sells: 48 } } }, relationships: { dex: { data: { id: "raydium" } } } }
  ]
};
