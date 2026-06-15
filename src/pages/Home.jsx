import React from "react";
import { Link } from "react-router-dom";
const cards = [
  {
    title: "Text Translator",
    desc: "Translate English text into any language using the RapidAPI translation engine.",
    tag: "RapidAPI · React · Tailwind",
    to: "/translator",
    icon: "🌐",
    color: "from-violet-600/20 to-violet-900/10 border-violet-800/40",
    badge: "bg-violet-900/50 text-violet-300",
  },
  {
    title: "String Generator",
    desc: "Generate random strings with custom length & character sets. Uses useState, useCallback, useEffect.",
    tag: "useState · useCallback · useEffect",
    to: "/string-generator",
    icon: "🔀",
    color: "from-cyan-600/20 to-cyan-900/10 border-cyan-800/40",
    badge: "bg-cyan-900/50 text-cyan-300",
  },
];

export default function Home() {
  return (
    <div className="fade-up">
      {/* Hero */}
      <div className="mb-14 text-center">
        <p className="text-xs font-mono tracking-widest text-violet-400 uppercase mb-3">
          Internship Project · Slab 1
        </p>
        <h1 className="font-display text-5xl font-extrabold text-white mb-4 leading-tight">
          React Mini{" "}
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: "linear-gradient(90deg,#a78bfa,#22d3ee)" }}
          >
            Apps
          </span>
        </h1>
        <p className="text-slate-400 text-lg max-w-lg mx-auto font-body">
          Two focused applications demonstrating React fundamentals, hooks, Tailwind
          styling, and client-side routing.
        </p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {cards.map((c) => (
          <Link
            key={c.to}
            to={c.to}
            className={`group block rounded-2xl border bg-gradient-to-br p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl ${c.color}`}
            style={{ boxShadow: "0 0 0 0 transparent" }}
          >
            <div className="text-4xl mb-5">{c.icon}</div>
            <h2 className="font-display text-2xl font-bold text-white mb-2 group-hover:text-violet-200 transition-colors">
              {c.title}
            </h2>
            <p className="text-slate-400 text-sm mb-5 leading-relaxed">{c.desc}</p>
            <span
              className={`inline-block text-xs font-mono px-3 py-1 rounded-full ${c.badge}`}
            >
              {c.tag}
            </span>
          </Link>
        ))}
      </div>

      {/* Footer note */}
      <p className="text-center text-slate-600 text-xs mt-16 font-mono">
        Client-side routing via react-router-dom v6
      </p>
    </div>
  );
}
