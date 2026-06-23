import React, { useState, useCallback } from "react";

function randomHex() {
  const arr = new Uint32Array(3);
  window.crypto.getRandomValues(arr);
  return "#" + arr.map((n) => (n % 256).toString(16).padStart(2, "0")).join("");
}

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function genPalette() {
  const base = randomHex();
  const [h, s] = hexToHsl(base);
  const hslToHex = (hh, ss, ll) => {
    ll /= 100;
    const a = (ss * Math.min(ll, 1 - ll)) / 100;
    const f = (n) => {
      const k = (n + hh / 30) % 12;
      const c = ll - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * c).toString(16).padStart(2, "0");
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };
  return [
    hslToHex(h, s, 25),
    hslToHex(h, s, 45),
    base,
    hslToHex((h + 30) % 360, s, 55),
    hslToHex((h + 180) % 360, s, 50),
  ];
}

export default function ColorPalette() {
  const [palette, setPalette] = useState(genPalette());
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [locked, setLocked] = useState(new Set());

  const generate = useCallback(() => {
    setPalette((prev) => {
      const next = genPalette();
      return prev.map((c, i) => (locked.has(i) ? c : next[i]));
    });
  }, [locked]);

  const toggleLock = (i) => {
    setLocked((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const copy = (hex, i) => {
    navigator.clipboard.writeText(hex);
    setCopiedIdx(i);
    setTimeout(() => setCopiedIdx(null), 1200);
  };

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-pink-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Color Palette Generator</h1>

      <div className="grid grid-cols-5 gap-3 mb-5">
        {palette.map((hex, i) => (
          <div key={i} className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--border)" }}>
            <div className="h-32 cursor-pointer relative group" style={{ background: hex }} onClick={() => copy(hex, i)}>
              <button
                onClick={(e) => { e.stopPropagation(); toggleLock(i); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/30 backdrop-blur text-white text-xs flex items-center justify-center hover:bg-black/50"
              >
                {locked.has(i) ? "🔒" : "🔓"}
              </button>
              {copiedIdx === i && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white text-xs font-mono">Copied!</div>
              )}
            </div>
            <p className="text-center text-xs font-mono py-2 text-slate-300" style={{ background: "var(--surface)" }}>{hex}</p>
          </div>
        ))}
      </div>

      <button onClick={generate} className="w-full py-3 rounded-xl font-display font-bold text-sm text-white" style={{ background: "linear-gradient(135deg,#ec4899,#7c3aed)" }}>
        Generate New Palette
      </button>
      <p className="text-xs text-slate-600 font-mono mt-3 text-center">Click a swatch to copy · Click 🔓 to lock a color in place</p>
    </div>
  );
}
