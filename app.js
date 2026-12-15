/* Solana Launch Survival — Long Tail Analytics track.
   Core data: CoinGecko API. Solana: CoinGecko Onchain network "solana".
   Key handling: if window.LONGTAIL_CONFIG.COINGECKO_API_KEY is set, the
   Pro base (https://pro-api.coingecko.com/api/v3) is used with header
   x-cg-pro-api-key; otherwise the free public API is used, no key.
   The key is NEVER in this repo — see config.js / .env.example. */
(function () {
  "use strict";
  var cfg = (window.LONGTAIL_CONFIG || {});
  var API_KEY = (cfg.COINGECKO_API_KEY || "").trim();
  var BASE = API_KEY ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
  var ALIVE_LIQ = 5000, ALIVE_VOL = 500;

  var $ = function (id) { return document.getElementById(id); };
  var fmtUSD = function (n) {
    if (n == null || isNaN(n)) return "—";
    if (Math.abs(n) >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    return "$" + Number(n).toFixed(2);
  };
  var fmtPct = function (n) {
    if (n == null || isNaN(n)) return "—";
    var cls = n >= 0 ? "up" : "down";
    return '<span class="' + cls + '">' + (n >= 0 ? "+" : "") + Number(n).toFixed(1) + "%</span>";
  };
  var fmtPrice = function (n) {
    if (n == null || isNaN(n)) return "—";
    if (n < 0.01) return "$" + Number(n).toFixed(6);
    if (n < 1) return "$" + Number(n).toFixed(4);
    return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  };
  var timeAgo = function (iso) {
    if (!iso) return "—";
    var d = Math.max(0, Date.now() - new Date(iso).getTime());
    var days = Math.floor(d / 86400000);
    if (days >= 1) return days + "d ago";
    var h = Math.floor(d / 3600000);
    if (h >= 1) return h + "h ago";
    return Math.floor(d / 60000) + "m ago";
  };

  // Onchain pool data: with an Analyst/Pro key this uses CoinGecko
  // Onchain; without a key it uses the GeckoTerminal public API
  // (CoinGecko's onchain data service, same response schema), because
  // CoinGecko's /onchain endpoints return 401 without a key. That keeps
  // the launch-survival panel live for every visitor, key or no key.
  function fetchOnchain(gtPath, cgPath) {
    if (API_KEY) return fetchJSON(cgPath || ("/onchain" + gtPath));
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch("https://api.geckoterminal.com/api/v2" + gtPath, {
      headers: { "Accept": "application/json;version=20230302" },
      signal: ctrl.signal
    }).then(function (r) {
      clearTimeout(t);
      if (!r.ok) throw new Error("GeckoTerminal HTTP " + r.status);
      return r.json();
    }).catch(function (e) { clearTimeout(t); throw e; });
  }

  function fetchJSON(path) {
    var headers = { "Accept": "application/json" };
    if (API_KEY) headers["x-cg-pro-api-key"] = API_KEY;
    var ctrl = new AbortController();
    var t = setTimeout(function () { ctrl.abort(); }, 15000);
    return fetch(BASE + path, { headers: headers, signal: ctrl.signal })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error("CoinGecko HTTP " + r.status); return r.json(); })
      .catch(function (e) { clearTimeout(t); throw e; });
  }

  function setBadge(live) {
    var b = $("dataBadge");
    if (live) { b.textContent = API_KEY ? "● LIVE — CoinGecko Pro API" : "● LIVE — CoinGecko public API"; b.className = "badge live"; }
    else { b.textContent = "● SAMPLE DATA — API unavailable"; b.className = "badge sample"; }
    $("sampleNotice").hidden = live;
  }

  // Sector map: coin id -> sector (public, hand-maintained list)
  var SECTORS = {
    solana: "Infrastructure", jito: "DeFi", jupiter: "DeFi", raydium: "DeFi",
    orca: "DeFi", marinade: "DeFi", kamino: "DeFi", drift: "DeFi",
    bonk: "Meme", dogwifhat: "Meme", popcat: "Meme", "book-of-meme": "Meme",
    "render-token": "AI", "bittensor": "AI", "artificial-superintelligence-alliance": "AI",
    "helium": "DePIN", "helium-mobile": "DePIN", "hivemapper": "DePIN",
    "star-atlas": "Gaming", "stepn": "Gaming", "aurory": "Gaming",
    "usd-coin": "Payments", tether: "Payments", pyth: "Infrastructure", wormhole: "Infrastructure"
  };

  function median(arr) {
    if (!arr.length) return null;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    return s[Math.floor(s.length / 2)];
  }

  function renderAll(data, live) {
    setBadge(live);
    $("updatedAt").textContent = "Last updated: " + new Date().toLocaleString("en-GB", { timeZone: "Asia/Ho_Chi_Minh" }) + " (VN) · " + (live ? "live CoinGecko data" : "SAMPLE DATA");
    var markets = data.markets || [];
    var pools = dedupePools((data.pools || []).concat(data.trending || []));

    // KPIs
    $("kpiTokens").textContent = markets.length ? markets.length : "—";
    var chg = markets.map(function (m) { return m.price_change_percentage_24h; }).filter(function (v) { return v != null; });
    $("kpiMedian").innerHTML = chg.length ? fmtPct(median(chg)) : "—";
    $("kpiVolume").textContent = fmtUSD(markets.reduce(function (a, m) { return a + (m.total_volume || 0); }, 0));
    var alive = pools.filter(isAlive).length;
    $("kpiAlive").textContent = pools.length ? alive + " / " + pools.length : "—";

    renderTokens(markets);
    renderMovers(markets);
    renderSectors(markets);
    renderSurvival(pools);
    renderPools(pools);
  }

  function dedupePools(pools) {
    var seen = {}, out = [];
    pools.forEach(function (p) {
      var a = (p.attributes && p.attributes.address) || p.id;
      if (!seen[a]) { seen[a] = true; out.push(p); }
    });
    return out;
  }
  function poolDex(p) { try { return p.relationships.dex.data.id; } catch (e) { return "unknown"; } }
  function poolVol24(p) { try { return p.attributes.volume_usd.h24 || 0; } catch (e) { return 0; } }
  function poolTx24(p) {
    try { var t = p.attributes.transactions.h24; return (t.buys || 0) + (t.sells || 0); } catch (e) { return 0; }
  }
  function isAlive(p) {
    var a = p.attributes || {};
    return (a.reserve_in_usd || 0) >= ALIVE_LIQ && poolTx24(p) > 0;
  }

  function renderTokens(markets) {
    var tb = document.querySelector("#tokensTable tbody");
    tb.innerHTML = markets.map(function (m, i) {
      return "<tr data-addr='" + (m.id || "") + "'><td>" + (i + 1) + "</td><td><strong>" + esc(m.name) + "</strong> <span style='color:var(--muted)'>" + esc((m.symbol || "").toUpperCase()) + "</span></td><td>" + fmtPrice(m.current_price) + "</td><td>" + fmtPct(m.price_change_percentage_24h) + "</td><td>" + fmtPct(m.price_change_percentage_7d_in_currency) + "</td><td>" + fmtUSD(m.total_volume) + "</td><td>" + fmtUSD(m.market_cap) + "</td></tr>";
    }).join("") || "<tr><td colspan='7'>No data.</td></tr>";
  }
  function renderMovers(markets) {
    var tb = document.querySelector("#moversTable tbody");
    var sorted = markets.slice().sort(function (a, b) { return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0); }).slice(0, 10);
    tb.innerHTML = sorted.map(function (m) {
      return "<tr><td><strong>" + esc(m.name) + "</strong> <span style='color:var(--muted)'>" + esc((m.symbol || "").toUpperCase()) + "</span></td><td>" + fmtPrice(m.current_price) + "</td><td>" + fmtPct(m.price_change_percentage_24h) + "</td><td>" + fmtUSD(m.total_volume) + "</td><td>" + fmtUSD(m.market_cap) + "</td></tr>";
    }).join("") || "<tr><td colspan='5'>No data.</td></tr>";
  }
  function renderSectors(markets) {
    var by = {};
    markets.forEach(function (m) {
      var s = SECTORS[m.id] || "Other";
      by[s] = by[s] || { chg: [], vol: 0, n: 0 };
      if (m.price_change_percentage_24h != null) by[s].chg.push(m.price_change_percentage_24h);
      by[s].vol += m.total_volume || 0; by[s].n++;
    });
    var rows = Object.keys(by).map(function (k) {
      return { name: k, avg: by[k].chg.length ? by[k].chg.reduce(function (a, b) { return a + b; }, 0) / by[k].chg.length : 0, vol: by[k].vol, n: by[k].n };
    }).sort(function (a, b) { return b.avg - a.avg; });
    var max = Math.max.apply(null, rows.map(function (r) { return Math.abs(r.avg); }).concat([1]));
    $("sectorChart").innerHTML = rows.map(function (r) {
      var w = Math.max(4, Math.abs(r.avg) / max * 100);
      return "<div class='sector-row'><span><strong>" + esc(r.name) + "</strong> <span style='color:var(--muted)'>(" + r.n + ")</span></span><span class='sector-bar'><span class='sector-fill" + (r.avg < 0 ? " neg" : "") + "' style='display:block;width:" + w + "%'></span></span><span style='text-align:right'>" + fmtPct(r.avg) + "<br><span style='color:var(--muted);font-size:12px'>" + fmtUSD(r.vol) + "</span></span></div>";
    }).join("") || "No data.";
  }
  function renderSurvival(pools) {
    var tb = document.querySelector("#survivalTable tbody");
    var by = {};
    pools.forEach(function (p) {
      var d = poolDex(p); by[d] = by[d] || [];
      by[d].push(p);
    });
    var now = Date.now();
    var rows = Object.keys(by).map(function (d) {
      var ps = by[d];
      var liq = ps.map(function (p) { return p.attributes.reserve_in_usd || 0; });
      var cohort = function (days) {
        var c = ps.filter(function (p) { return p.attributes.pool_created_at && (now - new Date(p.attributes.pool_created_at).getTime()) >= days * 86400000; });
        if (!c.length) return { pct: null, n: 0 };
        return { pct: c.filter(isAlive).length / c.length * 100, n: c.length };
      };
      var c7 = cohort(7), c30 = cohort(30);
      return { dex: d, n: ps.length, medLiq: median(liq), alivePct: ps.filter(isAlive).length / ps.length * 100, c7: c7, c30: c30 };
    }).sort(function (a, b) { return b.n - a.n; });
    tb.innerHTML = rows.map(function (r) {
      var cell = function (c) { return c.pct == null ? "— <span style='color:var(--muted)'>(n=0)</span>" : c.pct.toFixed(0) + "% <span style='color:var(--muted)'>(n=" + c.n + ")</span>"; };
      return "<tr><td><strong>" + esc(r.dex) + "</strong></td><td>" + r.n + "</td><td>" + fmtUSD(r.medLiq) + "</td><td>" + r.alivePct.toFixed(0) + "%</td><td>" + cell(r.c7) + "</td><td>" + cell(r.c30) + "</td></tr>";
    }).join("") || "<tr><td colspan='6'>No pool data.</td></tr>";
  }
  function renderPools(pools) {
    var tb = document.querySelector("#poolsTable tbody");
    var sorted = pools.slice().sort(function (a, b) {
      return new Date(b.attributes.pool_created_at || 0) - new Date(a.attributes.pool_created_at || 0);
    }).slice(0, 12);
    tb.innerHTML = sorted.map(function (p) {
      var a = p.attributes;
      var pc = null; try { pc = a.price_change_percentage.h24; } catch (e) {}
      return "<tr><td><strong>" + esc(a.name || p.id) + "</strong></td><td>" + esc(poolDex(p)) + "</td><td>" + timeAgo(a.pool_created_at) + "</td><td>" + fmtUSD(a.reserve_in_usd) + "</td><td>" + fmtUSD(poolVol24(p)) + "</td><td>" + fmtPct(pc) + "</td></tr>";
    }).join("") || "<tr><td colspan='6'>No pool data.</td></tr>";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function load() {
    setBadge(false); $("dataBadge").textContent = "Connecting to CoinGecko…"; $("dataBadge").className = "badge loading";
    // allSettled, not all: markets and onchain pools come from different
    // endpoints, and one failing panel must not knock the whole page
    // back to sample data.
    Promise.allSettled([
      fetchJSON("/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h%2C7d"),
      fetchOnchain("/networks/solana/new_pools?page=1"),
      fetchOnchain("/networks/solana/trending_pools?page=1")
    ]).then(function (res) {
      var markets = res[0].status === "fulfilled" ? res[0].value : null;
      var pools = res[1].status === "fulfilled" ? (res[1].value.data || []) : [];
      var trending = res[2].status === "fulfilled" ? (res[2].value.data || []) : [];
      if (markets && markets.length) {
        renderAll({ markets: markets, pools: pools, trending: trending }, true);
        if (!pools.length && !trending.length) {
          var tb = document.querySelector("#poolsTable tbody");
          if (tb) tb.innerHTML = "<tr><td colspan='6'>Live pool data is unavailable right now — market data above is live.</td></tr>";
        }
      } else {
        console.warn("CoinGecko markets API failed, using labelled sample data:", res[0].reason);
        renderAll({ markets: window.SAMPLE_DATA.markets, pools: window.SAMPLE_DATA.pools, trending: [] }, false);
      }
    });
  }

  function doSearch() {
    var q = $("searchInput").value.trim();
    var box = $("searchResult");
    if (!q) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = "<h2>Search result</h2><p>Looking up <code>" + esc(q) + "</code> on Solana via CoinGecko Onchain…</p>";
    var isAddr = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q);
    var gtPath = isAddr
      ? "/networks/solana/tokens/" + encodeURIComponent(q)
      : "/search/pools?query=" + encodeURIComponent(q) + "&network=solana";
    var cgPath = isAddr
      ? "/onchain/networks/solana/tokens/" + encodeURIComponent(q)
      : "/onchain/search?query=" + encodeURIComponent(q);
    fetchOnchain(gtPath, cgPath).then(function (res) {
      var t = res.data && res.data.attributes ? res.data.attributes : null;
      if (t) {
        box.innerHTML = "<h2>" + esc(t.name || q) + " <span style='color:var(--muted)'>" + esc(t.symbol || "") + "</span></h2><p>Price: <strong>" + esc(t.price_usd || "—") + " USD</strong> · 24h: " + fmtPct(t.price_change_percentage && t.price_change_percentage.h24) + " · FDV: " + fmtUSD(t.fdv_usd) + " · Market cap: " + fmtUSD(t.market_cap_usd) + "</p><p class='footnote'>Address: <code>" + esc(q) + "</code> · Source: CoinGecko Onchain (live)</p>";
      } else if (res.data && res.data.length) {
        box.innerHTML = "<h2>Matches for “" + esc(q) + "”</h2>" + res.data.slice(0, 8).map(function (d) {
          var a = d.attributes || {};
          return "<p><strong>" + esc(a.name || d.id) + "</strong> <span style='color:var(--muted)'>" + esc(a.symbol || "") + "</span> — " + esc(a.address || "") + "</p>";
        }).join("");
      } else {
        box.innerHTML = "<h2>No result</h2><p>No Solana token/pool found for <code>" + esc(q) + "</code> on CoinGecko Onchain.</p>";
      }
    }).catch(function () {
      box.innerHTML = "<h2>Search unavailable</h2><p>CoinGecko API is unreachable right now — search needs the live API. Try Refresh, or use the sample token list above.</p>";
    });
  }

  $("refreshBtn").addEventListener("click", load);
  $("searchBtn").addEventListener("click", doSearch);
  $("searchInput").addEventListener("keydown", function (e) { if (e.key === "Enter") doSearch(); });
  load();
})();
