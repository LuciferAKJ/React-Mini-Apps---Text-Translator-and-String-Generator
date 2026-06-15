import React, { useState, useCallback } from "react";
import { useRandomString } from "../hooks/useRandomString";

const Toggle = ({ label, checked, onChange }) => (
  <label className="flex items-center gap-3 cursor-pointer group">
    <div className="relative">
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={onChange}
      />
      <div
        className={`w-10 h-5 rounded-full transition-colors duration-200 ${
          checked ? "bg-violet-600" : "bg-slate-700"
        }`}
      />
      <div
        className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </div>
    <span className="text-sm text-slate-300 group-hover:text-white transition-colors">
      {label}
    </span>
  </label>
);

export default function StringGenerator() {
  // useState for all options
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(false);
  const [autoRefreshSeconds, setAutoRefreshSeconds] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const { string, history, generate, clearHistory } = useRandomString({
    length,
    includeUppercase,
    includeLowercase,
    includeNumbers,
    includeSymbols,
    autoRefreshSeconds,
  });
  const handleCopy = useCallback(
    (text, index) => {
      navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    },
    []
  );

  return (
    <div className="fade-up max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-cyan-400 uppercase mb-2">
          Task 2
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">
          String Generator
        </h1>
        <p className="text-slate-400 text-sm">
          Random strings with custom character sets.{" "}
          <span className="font-mono text-cyan-400">
            useState · useCallback · useEffect
          </span>{" "}
          all used.
        </p>
      </div>

      {/* Main card */}
      <div
        className="rounded-2xl border p-6 space-y-6"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        {/* Current string output */}
        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">
            Generated String
          </label>
          <div
            className="flex items-center gap-3 rounded-xl border px-4 py-3"
            style={{ borderColor: "var(--border)", background: "#0d0d15" }}
          >
            <code className="flex-1 font-mono text-cyan-300 text-sm break-all">
              {string || "—"}
            </code>
            <button
              onClick={() => handleCopy(string, -1)}
              className="shrink-0 text-xs font-mono text-slate-400 hover:text-cyan-300 transition"
            >
              {copiedIndex === -1 ? "✓" : "Copy"}
            </button>
          </div>
        </div>

        {/* Length slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-mono text-slate-500 uppercase tracking-widest">
              Length
            </label>
            <span className="text-sm font-mono text-cyan-400">{length}</span>
          </div>
          <input
            type="range"
            min={4}
            max={64}
            value={length}
            onChange={(e) => setLength(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
          <div className="flex justify-between text-xs text-slate-600 font-mono mt-1">
            <span>4</span><span>64</span>
          </div>
        </div>

        {/* Toggles */}
        <div>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">
            Character Sets
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Toggle label="Uppercase (A-Z)" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} />
            <Toggle label="Lowercase (a-z)" checked={includeLowercase} onChange={(e) => setIncludeLowercase(e.target.checked)} />
            <Toggle label="Numbers (0-9)"   checked={includeNumbers}   onChange={(e) => setIncludeNumbers(e.target.checked)} />
            <Toggle label="Symbols (!@#…)"  checked={includeSymbols}   onChange={(e) => setIncludeSymbols(e.target.checked)} />
          </div>
        </div>

        {/* Auto-refresh */}
        <div>
          <label className="block text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">
            Auto-refresh every
          </label>
          <div className="flex gap-2">
            {[0, 3, 5, 10].map((s) => (
              <button
                key={s}
                onClick={() => setAutoRefreshSeconds(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  autoRefreshSeconds === s
                    ? "bg-violet-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                }`}
              >
                {s === 0 ? "Off" : `${s}s`}
              </button>
            ))}
          </div>
        </div>

        {/* Generate button */}
        <button
          onClick={generate}
          className="w-full py-3 rounded-xl font-display font-bold text-sm tracking-wide text-white transition-all duration-200 hover:opacity-90 active:scale-95"
          style={{
            background: "linear-gradient(135deg,#0891b2,#7c3aed)",
          }}
        >
          Generate New String
        </button>
      </div>

      {/* History */}
      {history.length > 1 && (
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">
              History (last 10)
            </p>
            <button
              onClick={clearHistory}
              className="text-xs font-mono text-red-400 hover:text-red-300 transition"
            >
              Clear
            </button>
          </div>
          <div
            className="rounded-xl border divide-y"
            style={{ borderColor: "var(--border)", divideColor: "var(--border)" }}
          >
            {history.map((s, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-2.5"
                style={{ borderColor: "var(--border)" }}
              >
                <code className="flex-1 font-mono text-xs text-slate-400 break-all">
                  {s}
                </code>
                <button
                  onClick={() => handleCopy(s, i)}
                  className="shrink-0 text-xs font-mono text-slate-600 hover:text-cyan-400 transition"
                >
                  {copiedIndex === i ? "✓" : "Copy"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
