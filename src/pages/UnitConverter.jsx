import React, { useState, useMemo } from "react";

const CATEGORIES = {
  Length: {
    icon: "📏",
    units: {
      Meter: 1,
      Kilometer: 1000,
      Mile: 1609.34,
      Yard: 0.9144,
      Foot: 0.3048,
      Inch: 0.0254,
      Centimeter: 0.01,
      Millimeter: 0.001,
      Nanometer: 1e-9,
    },
  },
  Weight: {
    icon: "⚖️",
    units: {
      Kilogram: 1,
      Gram: 0.001,
      Milligram: 1e-6,
      Pound: 0.453592,
      Ounce: 0.0283495,
      Tonne: 1000,
      Stone: 6.35029,
    },
  },
  Temperature: {
    icon: "🌡️",
    units: { Celsius: null, Fahrenheit: null, Kelvin: null },
  },
  Speed: {
    icon: "💨",
    units: {
      "m/s": 1,
      "km/h": 0.277778,
      "mph": 0.44704,
      Knot: 0.514444,
      "ft/s": 0.3048,
    },
  },
  Data: {
    icon: "💾",
    units: {
      Bit: 1,
      Byte: 8,
      Kilobyte: 8_000,
      Megabyte: 8_000_000,
      Gigabyte: 8_000_000_000,
      Terabyte: 8_000_000_000_000,
      Kilobit: 1_000,
      Megabit: 1_000_000,
    },
  },
  Area: {
    icon: "📐",
    units: {
      "m²": 1,
      "km²": 1_000_000,
      "cm²": 0.0001,
      "ft²": 0.092903,
      "in²": 0.00064516,
      Acre: 4046.86,
      Hectare: 10_000,
    },
  },
};

function convertTemp(value, from, to) {
  let celsius;
  if (from === "Celsius") celsius = value;
  else if (from === "Fahrenheit") celsius = (value - 32) * 5 / 9;
  else celsius = value - 273.15;
  if (to === "Celsius") return celsius;
  if (to === "Fahrenheit") return celsius * 9 / 5 + 32;
  return celsius + 273.15;
}

function convert(value, from, to, category) {
  if (category === "Temperature") return convertTemp(value, from, to);
  const units = CATEGORIES[category].units;
  const inBase = value * units[from];
  return inBase / units[to];
}

function fmt(n) {
  if (isNaN(n)) return "—";
  if (Math.abs(n) >= 1e9) return n.toExponential(4);
  if (Math.abs(n) < 0.0001 && n !== 0) return n.toExponential(4);
  return parseFloat(n.toFixed(6)).toString();
}

export default function UnitConverter() {
  const [category, setCategory] = useState("Length");
  const [from, setFrom] = useState("Meter");
  const [to, setTo] = useState("Foot");
  const [input, setInput] = useState("1");

  const unitKeys = Object.keys(CATEGORIES[category].units);

  const result = useMemo(() => {
    const v = parseFloat(input);
    if (isNaN(v)) return "—";
    return fmt(convert(v, from, to, category));
  }, [input, from, to, category]);

  // All-in-one conversion table for current input
  const table = useMemo(() => {
    const v = parseFloat(input);
    if (isNaN(v)) return [];
    return unitKeys.map((u) => ({
      unit: u,
      value: u === from ? input : fmt(convert(v, from, u, category)),
    }));
  }, [input, from, category, unitKeys]);

  const changeCategory = (cat) => {
    setCategory(cat);
    const keys = Object.keys(CATEGORIES[cat].units);
    setFrom(keys[0]);
    setTo(keys[1]);
    setInput("1");
  };

  const swap = () => { setFrom(to); setTo(from); };

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-lime-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Unit Converter</h1>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {Object.entries(CATEGORIES).map(([cat, { icon }]) => (
          <button key={cat} onClick={() => changeCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-all ${category === cat ? "bg-lime-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
            <span>{icon}</span>{cat}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {/* Input */}
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-xl border bg-transparent text-white text-2xl font-mono px-4 py-3 focus:outline-none focus:ring-2 focus:ring-lime-500"
          style={{ borderColor: "var(--border)" }}
        />

        {/* From / To */}
        <div className="flex items-center gap-2">
          <select value={from} onChange={(e) => setFrom(e.target.value)}
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-3 py-2.5 text-sm" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            {unitKeys.map((u) => <option key={u} value={u} style={{ background: "#12121a" }}>{u}</option>)}
          </select>
          <button onClick={swap} className="text-lime-400 text-lg px-2 hover:scale-110 transition-transform">⇄</button>
          <select value={to} onChange={(e) => setTo(e.target.value)}
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-3 py-2.5 text-sm" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
            {unitKeys.map((u) => <option key={u} value={u} style={{ background: "#12121a" }}>{u}</option>)}
          </select>
        </div>

        {/* Main result */}
        <div className="rounded-xl border px-4 py-4 text-center" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
          <p className="text-3xl font-display font-bold text-lime-300">{result} {to}</p>
          <p className="text-xs text-slate-500 font-mono mt-1">{input} {from} = {result} {to}</p>
        </div>

        {/* Full table */}
        <div>
          <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">All conversions</p>
          <div className="rounded-xl border divide-y" style={{ borderColor: "var(--border)" }}>
            {table.map((row) => (
              <div key={row.unit} className={`flex justify-between px-4 py-2 text-sm font-mono ${row.unit === from ? "text-lime-400" : "text-slate-400"}`} style={{ borderColor: "var(--border)" }}>
                <span>{row.unit}</span>
                <span>{row.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}