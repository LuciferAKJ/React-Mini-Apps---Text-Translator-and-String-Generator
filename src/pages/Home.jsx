import React from "react";
import { Link } from "react-router-dom";

const cards = [
  { title: "Text Translator", desc: "English to any language, with romanization.", to: "/translator", icon: "🌐", c: "border-violet-800/40 hover:border-violet-600" },
  { title: "String Generator", desc: "Random strings, custom rules.", to: "/string-generator", icon: "🔀", c: "border-cyan-800/40 hover:border-cyan-600" },
  { title: "Weather", desc: "Live conditions + 5-day forecast.", to: "/weather", icon: "⛅", c: "border-sky-800/40 hover:border-sky-600" },
  { title: "Movie Search", desc: "Find films, posters, ratings.", to: "/movies", icon: "🎬", c: "border-amber-800/40 hover:border-amber-600" },
  { title: "GitHub Viewer", desc: "Look up any dev's profile.", to: "/github", icon: "🐙", c: "border-slate-700 hover:border-slate-500" },
  { title: "Crypto Tracker", desc: "Live prices with sparklines.", to: "/crypto", icon: "📈", c: "border-emerald-800/40 hover:border-emerald-600" },
  { title: "Currency Converter", desc: "Convert between currencies.", to: "/currency", icon: "💱", c: "border-teal-800/40 hover:border-teal-600" },
  { title: "QR Code", desc: "Generate & download QR codes.", to: "/qr", icon: "▦", c: "border-fuchsia-800/40 hover:border-fuchsia-600" },
  { title: "Password Strength", desc: "Check & generate strong passwords.", to: "/password", icon: "🔒", c: "border-rose-800/40 hover:border-rose-600" },
  { title: "Typing Test", desc: "Measure your typing speed (WPM).", to: "/typing", icon: "⌨️", c: "border-orange-800/40 hover:border-orange-600" },
  { title: "Color Palette", desc: "Generate harmonious color sets.", to: "/colors", icon: "🎨", c: "border-pink-800/40 hover:border-pink-600" },
];

export default function Home() {
  return (
    <div className="fade-up">
      <div className="mb-12 text-center">
        <p className="text-xs font-mono tracking-widest text-violet-400 uppercase mb-3">Personal Project</p>
        <h1 className="font-display text-5xl font-extrabold text-white mb-4">
          Slab<span className="text-violet-400">1</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-lg mx-auto">
          A growing collection of small React apps — each one built to learn a specific skill.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link key={c.to} to={c.to}
            className={`group block rounded-xl border p-6 transition-all duration-200 hover:-translate-y-0.5 ${c.c}`}
            style={{ background: "var(--surface)" }}>
            <div className="text-3xl mb-3">{c.icon}</div>
            <h2 className="font-display text-lg font-bold text-white mb-1">{c.title}</h2>
            <p className="text-slate-500 text-sm">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
