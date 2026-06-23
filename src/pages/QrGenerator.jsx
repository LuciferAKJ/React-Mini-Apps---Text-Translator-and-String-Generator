import React, { useState } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

export default function QrGenerator() {
  const [text, setText] = useState("");
  const [size, setSize] = useState(240);
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const value = text.trim();
  const qrUrl = value
    ? `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}`
    : null;

  const handleGenerate = () => { if (value) addRecent(value); };

  const download = () => {
    if (!qrUrl) return;
    const a = document.createElement("a");
    a.href = qrUrl;
    a.download = "qrcode.png";
    a.target = "_blank";
    a.click();
  };

  return (
    <div className="fade-up max-w-md mx-auto">
      <p className="text-xs font-mono tracking-widest text-fuchsia-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">QR Code Generator</h1>

      <PillList items={recents} onPick={(t) => setText(t)} onClear={clearRecents} label="Recent" accent="fuchsia" />

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="Enter URL or text…"
          className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500"
          style={{ borderColor: "var(--border)" }}
        />

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-xs font-mono text-slate-500 uppercase">Size</span>
            <span className="text-xs font-mono text-fuchsia-400">{size}px</span>
          </div>
          <input type="range" min={120} max={400} step={20} value={size}
            onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-fuchsia-500" />
        </div>

        <button onClick={handleGenerate}
          className="w-full py-3 rounded-xl font-display font-bold text-sm text-white"
          style={{ background: "linear-gradient(135deg,#c026d3,#7c3aed)" }}>
          Generate
        </button>

        {qrUrl && (
          <div className="rounded-xl border p-5 text-center" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
            <img src={qrUrl} alt="QR Code" className="mx-auto rounded-lg" />
            <button onClick={download} className="mt-4 text-xs font-mono text-fuchsia-400 hover:text-fuchsia-300">
              ↓ Download PNG
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
