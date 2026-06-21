import React, { useState, useEffect, useCallback } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

const POPULAR = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "CNY", "CHF", "SGD"];

// Primary: Frankfurter (ECB-backed, free, no key). Fallback: exchangerate.host
async function fetchRate(from, to) {
  try {
    const res = await fetch(`https://api.frankfurter.app/latest?from=${from}&to=${to}`);
    if (!res.ok) throw new Error("primary failed");
    const data = await res.json();
    const r = data.rates?.[to];
    if (!r) throw new Error("no rate");
    return r;
  } catch {
    const res2 = await fetch(`https://open.er-api.com/v6/latest/${from}`);
    if (!res2.ok) throw new Error("Both providers failed — check your internet connection");
    const data2 = await res2.json();
    const r2 = data2.rates?.[to];
    if (!r2) throw new Error("Rate not available for this pair");
    return r2;
  }
}

export default function CurrencyConverter() {
  const [amount, setAmount] = useState(1);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [rate, setRate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const r = await fetchRate(from, to);
      setRate(r);
      addRecent(`${from} → ${to}`);
    } catch (e) { setError(e.message); setRate(null); }
    finally { setLoading(false); }
  }, [from, to, addRecent]);

  useEffect(() => { load(); }, [load]);

  const swap = () => { setFrom(to); setTo(from); };

  const applyRecent = (pair) => {
    const [f, t] = pair.split(" → ");
    setFrom(f); setTo(t);
  };

  return (
    <div className="fade-up max-w-md mx-auto">
      <p className="text-xs font-mono tracking-widest text-teal-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Currency Converter</h1>

      <PillList items={recents} onPick={applyRecent} onClear={clearRecents} label="Recent pairs" accent="teal" />

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full rounded-xl border bg-transparent text-white text-2xl font-mono px-4 py-3 focus:outline-none focus:ring-2 focus:ring-teal-500"
          style={{ borderColor: "var(--border)" }}
        />

        <div className="flex items-center gap-2">
          <select value={from} onChange={(e) => setFrom(e.target.value)}
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-3 py-2.5 text-sm" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            {POPULAR.map((c) => <option key={c} value={c} style={{ background: "#12121a" }}>{c}</option>)}
          </select>
          <button onClick={swap} className="text-teal-400 text-lg px-2 hover:scale-110 transition-transform">⇄</button>
          <select value={to} onChange={(e) => setTo(e.target.value)}
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-3 py-2.5 text-sm" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            {POPULAR.map((c) => <option key={c} value={c} style={{ background: "#12121a" }}>{c}</option>)}
          </select>
        </div>

        {error && (
          <div className="rounded-xl border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400 flex items-center justify-between">
            <span>{error}</span>
            <button onClick={load} className="text-xs font-mono underline shrink-0 ml-3">Retry</button>
          </div>
        )}

        <div className="rounded-xl border px-4 py-4 text-center" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
          {loading ? (
            <p className="text-slate-500 text-sm">Converting…</p>
          ) : rate ? (
            <>
              <p className="text-3xl font-display font-bold text-teal-300">
                {(amount * rate).toLocaleString(undefined, { maximumFractionDigits: 2 })} {to}
              </p>
              <p className="text-xs text-slate-500 font-mono mt-1">1 {from} = {rate.toFixed(4)} {to}</p>
            </>
          ) : null}
        </div>

        {/* Quick reference table */}
        {rate && (
          <div className="grid grid-cols-4 gap-2 pt-2">
            {[1, 10, 100, 1000].map((v) => (
              <div key={v} className="text-center rounded-lg border px-2 py-2" style={{ borderColor: "var(--border)" }}>
                <p className="text-[11px] text-slate-500 font-mono">{v} {from}</p>
                <p className="text-xs text-teal-300 font-mono">{(v * rate).toLocaleString(undefined, { maximumFractionDigits: 1 })}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
