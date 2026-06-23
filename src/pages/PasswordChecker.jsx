import React, { useState, useMemo, useCallback } from "react";

function analyze(pw) {
  const checks = {
    length8: pw.length >= 8,
    length12: pw.length >= 12,
    upper: /[A-Z]/.test(pw),
    lower: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
    noRepeat: !/(.)\1{2,}/.test(pw),
  };
  const score = Object.values(checks).filter(Boolean).length;
  let label, color;
  if (!pw) { label = "—"; color = "#475569"; }
  else if (score <= 2) { label = "Very weak"; color = "#ef4444"; }
  else if (score <= 4) { label = "Weak"; color = "#f97316"; }
  else if (score <= 5) { label = "Okay"; color = "#eab308"; }
  else if (score <= 6) { label = "Strong"; color = "#22c55e"; }
  else { label = "Very strong"; color = "#10b981"; }
  return { checks, score, label, color };
}

function genPassword(length, opts) {
  let charset = "abcdefghijklmnopqrstuvwxyz";
  if (opts.upper) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  if (opts.number) charset += "0123456789";
  if (opts.symbol) charset += "!@#$%^&*()-_=+[]{}";
  const arr = new Uint32Array(length);
  window.crypto.getRandomValues(arr);
  return Array.from(arr, (n) => charset[n % charset.length]).join("");
}

const ITEMS = [
  ["length8", "At least 8 characters"],
  ["length12", "At least 12 characters"],
  ["upper", "Uppercase letter"],
  ["lower", "Lowercase letter"],
  ["number", "Number"],
  ["symbol", "Symbol"],
  ["noRepeat", "No 3+ repeated chars"],
];

export default function PasswordChecker() {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [genLength, setGenLength] = useState(16);
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => analyze(pw), [pw]);

  const handleGenerate = useCallback(() => {
    const newPw = genPassword(genLength, { upper: true, number: true, symbol: true });
    setPw(newPw);
    setShow(true);
  }, [genLength]);

  const copy = () => {
    if (!pw) return;
    navigator.clipboard.writeText(pw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fade-up max-w-md mx-auto">
      <p className="text-xs font-mono tracking-widest text-rose-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Password Strength</h1>

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="relative">
          <input
            type={show ? "text" : "password"}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Type or generate a password…"
            className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 pr-20 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-rose-500"
            style={{ borderColor: "var(--border)" }}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-2">
            <button onClick={() => setShow((s) => !s)} className="text-xs text-slate-500 hover:text-white">{show ? "Hide" : "Show"}</button>
            <button onClick={copy} className="text-xs text-rose-400 hover:text-rose-300">{copied ? "✓" : "Copy"}</button>
          </div>
        </div>

        {/* Strength bar */}
        <div>
          <div className="h-2 rounded-full overflow-hidden bg-slate-800">
            <div className="h-full transition-all duration-300" style={{ width: `${(result.score / 7) * 100}%`, background: result.color }} />
          </div>
          <p className="text-sm font-mono mt-2" style={{ color: result.color }}>{result.label}</p>
        </div>

        {/* Checklist */}
        <div className="grid grid-cols-2 gap-1.5">
          {ITEMS.map(([key, label]) => (
            <div key={key} className={`text-xs flex items-center gap-1.5 ${result.checks[key] ? "text-emerald-400" : "text-slate-600"}`}>
              <span>{result.checks[key] ? "✓" : "○"}</span>{label}
            </div>
          ))}
        </div>

        {/* Generator */}
        <div className="pt-3 border-t" style={{ borderColor: "var(--border)" }}>
          <div className="flex justify-between mb-2">
            <span className="text-xs font-mono text-slate-500 uppercase">Generate length</span>
            <span className="text-xs font-mono text-rose-400">{genLength}</span>
          </div>
          <input type="range" min={8} max={32} value={genLength} onChange={(e) => setGenLength(Number(e.target.value))} className="w-full accent-rose-500 mb-3" />
          <button onClick={handleGenerate} className="w-full py-2.5 rounded-xl font-display font-bold text-sm text-white" style={{ background: "linear-gradient(135deg,#e11d48,#7c3aed)" }}>
            Generate Strong Password
          </button>
        </div>
      </div>
    </div>
  );
}
