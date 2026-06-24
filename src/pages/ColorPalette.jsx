import React, { useState, useCallback } from "react";

function hexToHsl(hex) {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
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

function hslToHex(h, s, l) {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * c).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function hexToRgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function randomH() {
  const arr = new Uint32Array(1);
  window.crypto.getRandomValues(arr);
  return arr[0] % 360;
}

function isDark(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

const MODES = [
  { label: "Monochromatic", key: "mono" },
  { label: "Analogous", key: "analogous" },
  { label: "Complementary", key: "complementary" },
  { label: "Triadic", key: "triadic" },
  { label: "Split-Complement", key: "split" },
  { label: "Tetradic", key: "tetradic" },
];

function generatePalette(mode, count = 8) {
  const h = randomH();
  const s = 55 + (randomH() % 25); // 55–80
  const steps = [];

  switch (mode) {
    case "mono":
      for (let i = 0; i < count; i++) steps.push(hslToHex(h, s, 15 + i * 9));
      break;
    case "analogous": {
      const hues = [-30, -15, 0, 15, 30, 45, 60, 75].slice(0, count);
      hues.forEach((d, i) => steps.push(hslToHex((h + d + 360) % 360, s, 35 + i * 6)));
      break;
    }
    case "complementary": {
      const compl = (h + 180) % 360;
      for (let i = 0; i < count / 2; i++) steps.push(hslToHex(h, s, 25 + i * 14));
      for (let i = 0; i < count / 2; i++) steps.push(hslToHex(compl, s, 25 + i * 14));
      break;
    }
    case "triadic": {
      const bases = [h, (h + 120) % 360, (h + 240) % 360];
      for (let i = 0; i < count; i++) steps.push(hslToHex(bases[i % 3], s, 30 + i * 8));
      break;
    }
    case "split": {
      const bases = [h, (h + 150) % 360, (h + 210) % 360];
      for (let i = 0; i < count; i++) steps.push(hslToHex(bases[i % 3], s, 30 + i * 8));
      break;
    }
    case "tetradic": {
      const bases = [h, (h + 90) % 360, (h + 180) % 360, (h + 270) % 360];
      for (let i = 0; i < count; i++) steps.push(hslToHex(bases[i % 4], s, 30 + i * 9));
      break;
    }
    default:
      for (let i = 0; i < count; i++) steps.push(hslToHex(h, s, 15 + i * 9));
  }
  return steps.slice(0, count);
}

const FORMAT_LABELS = ["HEX", "RGB", "HSL"];

export default function ColorPalette() {
  const [mode, setMode] = useState("mono");
  const [count, setCount] = useState(8);
  const [palette, setPalette] = useState(() => generatePalette("mono", 8));
  const [locked, setLocked] = useState(new Set());
  const [copiedKey, setCopiedKey] = useState(null);
  const [format, setFormat] = useState("HEX");

  const generate = useCallback(() => {
    setPalette((prev) => {
      const next = generatePalette(mode, count);
      return next.map((c, i) => locked.has(i) ? prev[i] : c);
    });
  }, [mode, count, locked]);

  const changeMode = (m) => {
    setMode(m);
    setLocked(new Set());
    setPalette(generatePalette(m, count));
  };

  const changeCount = (n) => {
    setCount(n);
    setLocked(new Set());
    setPalette(generatePalette(mode, n));
  };

  const toggleLock = (i) => {
    setLocked((prev) => {
      const n = new Set(prev);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });
  };

  const formatColor = (hex) => {
    if (format === "RGB") {
      const [r, g, b] = hexToRgb(hex);
      return `rgb(${r}, ${g}, ${b})`;
    }
    if (format === "HSL") {
      const [h, s, l] = hexToHsl(hex);
      return `hsl(${h}, ${s}%, ${l}%)`;
    }
    return hex;
  };

  const copy = (hex, key) => {
    navigator.clipboard.writeText(formatColor(hex));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1200);
  };

  const copyAll = () => {
    const text = palette.map(formatColor).join("\n");
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fade-up max-w-3xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-pink-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Color Palette Generator</h1>

      {/* Mode selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {MODES.map((m) => (
          <button key={m.key} onClick={() => changeMode(m.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${mode === m.key ? "bg-pink-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
            {m.label}
          </button>
        ))}
      </div>

      {/* Count + format */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Colors:</span>
          {[4, 6, 8, 10].map((n) => (
            <button key={n} onClick={() => changeCount(n)}
              className={`w-8 h-8 rounded-lg text-xs font-mono transition-all ${count === n ? "bg-pink-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
              {n}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Format:</span>
          {FORMAT_LABELS.map((f) => (
            <button key={f} onClick={() => setFormat(f)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all ${format === f ? "bg-violet-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
              {f}
            </button>
          ))}
        </div>
        <button onClick={copyAll} className="ml-auto text-xs font-mono text-pink-400 hover:text-pink-300">Copy all</button>
      </div>

      {/* Palette grid */}
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(count, 4)}, 1fr)` }}>
        {palette.map((hex, i) => {
          const dark = isDark(hex);
          const textCls = dark ? "text-white/80" : "text-black/70";
          return (
            <div key={i} className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--border)" }}>
              <div
                className="h-24 cursor-pointer relative group flex items-end p-2"
                style={{ background: hex }}
                onClick={() => copy(hex, i)}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); toggleLock(i); }}
                  className={`absolute top-2 right-2 text-xs w-6 h-6 rounded-full bg-black/20 backdrop-blur flex items-center justify-center hover:bg-black/40 ${textCls}`}
                >
                  {locked.has(i) ? "🔒" : "🔓"}
                </button>
                {copiedKey === i && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm">
                    <span className="text-white text-xs font-mono">Copied!</span>
                  </div>
                )}
              </div>
              <div className="px-2 py-1.5 text-center" style={{ background: "var(--surface)" }}>
                <p className="text-[11px] font-mono text-slate-400 truncate">{formatColor(hex)}</p>
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={generate} className="w-full mt-5 py-3 rounded-xl font-display font-bold text-sm text-white"
        style={{ background: "linear-gradient(135deg,#ec4899,#7c3aed)" }}>
        Generate New Palette
      </button>
      <p className="text-xs text-slate-600 font-mono mt-3 text-center">Click a swatch to copy · 🔒 to lock · Space bar to regenerate</p>
    </div>
  );
}
