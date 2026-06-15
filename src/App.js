import React from "react";
import { BrowserRouter as Router, Routes, Route, NavLink } from "react-router-dom";
import Translator from "./pages/Translator";
import StringGenerator from "./pages/StringGenerator";
import Home from "./pages/Home";

function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-4 py-2 text-sm font-display font-semibold tracking-wide transition-all duration-200 border-b-2 ${
      isActive
        ? "text-violet-400 border-violet-500"
        : "text-slate-400 border-transparent hover:text-violet-300 hover:border-violet-700"
    }`;

  return (
    <nav
      className="sticky top-0 z-50 flex items-center gap-1 px-6 py-3 border-b"
      style={{
        background: "rgba(10,10,15,0.85)",
        backdropFilter: "blur(12px)",
        borderColor: "var(--border)",
      }}
    >
      {/* Logo */}
      <span className="font-display font-bold text-lg text-white mr-8 tracking-tight">
        <span className="text-violet-400">React</span>
        <span className="text-cyan-400">On</span>
      </span>

      <NavLink to="/" end className={linkClass}>Home</NavLink>
      <NavLink to="/translator" className={linkClass}>Translator</NavLink>
      <NavLink to="/string-generator" className={linkClass}>String Generator</NavLink>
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
          </Routes>
        </main>
      </div>
    </Router>
  );
}
