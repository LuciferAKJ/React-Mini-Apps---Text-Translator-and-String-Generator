import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import Home from "./pages/Home";
import Translator from "./pages/Translator";
import StringGenerator from "./pages/StringGenerator";
import Weather from "./pages/Weather";
import MovieSearch from "./pages/MovieSearch";
import GithubViewer from "./pages/GithubViewer";
import CryptoTracker from "./pages/CryptoTracker";
import CurrencyConverter from "./pages/CurrencyConverter";

const NAV = [
  { to: "/", label: "Home", end: true },
  { to: "/translator", label: "Translator" },
  { to: "/string-generator", label: "Strings" },
  { to: "/weather", label: "Weather" },
  { to: "/movies", label: "Movies" },
  { to: "/github", label: "GitHub" },
  { to: "/crypto", label: "Crypto" },
  { to: "/currency", label: "Currency" },
];

function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-display font-semibold tracking-wide whitespace-nowrap transition-all duration-200 border-b-2 ${
      isActive
        ? "text-violet-400 border-violet-500"
        : "text-slate-400 border-transparent hover:text-violet-300 hover:border-violet-700"
    }`;

  return (
    <nav
      className="sticky top-0 z-50 flex items-center gap-1 px-6 py-3 border-b overflow-x-auto"
      style={{ background: "rgba(10,10,15,0.85)", backdropFilter: "blur(12px)", borderColor: "var(--border)" }}
    >
      <span className="font-display font-bold text-lg text-white mr-6 tracking-tight shrink-0">
        <span className="text-violet-400">React</span><span className="text-cyan-400">On</span>
      </span>
      {NAV.map((n) => (
        <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>{n.label}</NavLink>
      ))}
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen" style={{ background: "var(--bg)" }}>
        <Navbar />
        <main className="max-w-4xl mx-auto px-4 py-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/translator" element={<Translator />} />
            <Route path="/string-generator" element={<StringGenerator />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/movies" element={<MovieSearch />} />
            <Route path="/github" element={<GithubViewer />} />
            <Route path="/crypto" element={<CryptoTracker />} />
            <Route path="/currency" element={<CurrencyConverter />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
