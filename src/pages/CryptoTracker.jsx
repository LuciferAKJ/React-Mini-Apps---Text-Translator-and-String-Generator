import React, { useState, useEffect, useCallback } from "react";

const REFRESH_OPTIONS = [
  { label: "1m", ms: 60_000 },
  { label: "5m", ms: 5 * 60_000 },
  { label: "10m", ms: 10 * 60_000 },
];

function Sparkline({ points, positive }) {
  if (!points || points.length < 2) return <div className="w-24 h-8" />;
  const min = Math.min(...points), max = Math.max(...points);
  const range = max - min || 1;
  const w = 96, h = 32;
  const path = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w;
      const y = h - ((p - min) / range) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg width={w} height={h} className="shrink-0">
      <path d={path} fill="none" stroke={positive ? "#34d399" : "#f87171"} strokeWidth="1.5" />
    </svg>
  );
}

export default function CryptoTracker() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshMs, setRefreshMs] = useState(REFRESH_OPTIONS[1].ms); // default 5m
  const [favorites, setFavorites] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchCoins = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=30&page=1&price_change_percentage=24h&sparkline=true"
      );
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setCoins(data);
      setLastUpdated(new Date());
      setError("");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchCoins();
    const id = setInterval(fetchCoins, refreshMs);
    return () => clearInterval(id);
  }, [fetchCoins, refreshMs]);

  const toggleFavorite = (id) => {
    setFavorites((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
  };

  const sorted = [...coins].sort((a, b) => {
    const aFav = favorites.includes(a.id), bFav = favorites.includes(b.id);
    if (aFav !== bFav) return aFav ? -1 : 1;
    return 0;
  });

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-mono tracking-widest text-emerald-400 uppercase">Tool</p>
        {lastUpdated && (
          <p className="text-xs font-mono text-slate-600">Updated {lastUpdated.toLocaleTimeString()}</p>
        )}
      </div>
      <h1 className="font-display text-4xl font-extrabold text-white mb-4">Crypto Tracker</h1>

      <div className="flex items-center gap-2 mb-5">
        <span className="text-xs font-mono text-slate-500">Refresh:</span>
        {REFRESH_OPTIONS.map((opt) => (
          <button key={opt.label} onClick={() => setRefreshMs(opt.ms)}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
              refreshMs === opt.ms ? "bg-emerald-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"
            }`}>
            {opt.label}
          </button>
        ))}
        <button onClick={fetchCoins} className="ml-auto text-xs font-mono text-emerald-400 hover:text-emerald-300">
          ↻ Refresh now
        </button>
      </div>

      {loading && <p className="text-slate-500 text-sm">Loading…</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}

      <div className="rounded-2xl border divide-y" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        {sorted.map((c) => {
          const positive = c.price_change_percentage_24h >= 0;
          const isFav = favorites.includes(c.id);
          return (
            <div key={c.id} className="flex items-center gap-3 px-4 py-3" style={{ borderColor: "var(--border)" }}>
              <button onClick={() => toggleFavorite(c.id)} className={`text-sm shrink-0 ${isFav ? "text-yellow-400" : "text-slate-700 hover:text-slate-500"}`}>
                ★
              </button>
              <img src={c.image} alt="" className="w-6 h-6 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                <p className="text-xs text-slate-500 uppercase">{c.symbol}</p>
              </div>
              <Sparkline points={c.sparkline_in_7d?.price} positive={positive} />
              <div className="text-right shrink-0 w-20">
                <p className="text-sm font-mono text-white">${c.current_price.toLocaleString()}</p>
                <p className={`text-xs font-mono ${positive ? "text-emerald-400" : "text-red-400"}`}>
                  {positive ? "▲" : "▼"} {Math.abs(c.price_change_percentage_24h || 0).toFixed(2)}%
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <p className="text-xs text-slate-600 font-mono mt-3">30 coins · 7-day sparkline · CoinGecko API · click ★ to pin favorites</p>
    </div>
  );
}
