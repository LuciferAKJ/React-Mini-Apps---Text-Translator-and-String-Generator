import React, { useState } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

const LANGUAGES = [
  { code: "hi", label: "Hindi" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "es", label: "Spanish" },
  { code: "zh-CN", label: "Chinese (Simplified)" },
  { code: "ar", label: "Arabic" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "it", label: "Italian" },
  { code: "nl", label: "Dutch" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" },
  { code: "th", label: "Thai" },
];

// Languages whose script needs a romanized reading aid
const NON_LATIN = new Set(["hi", "zh-CN", "ar", "ja", "ko", "ru", "th"]);

const RAPIDAPI_KEY = process.env.REACT_APP_RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = "deep-translate1.p.rapidapi.com";

async function translateText(text, targetLang) {
  const response = await fetch(
    "https://deep-translate1.p.rapidapi.com/language/translate/v2",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-RapidAPI-Key": RAPIDAPI_KEY,
        "X-RapidAPI-Host": RAPIDAPI_HOST,
      },
      body: JSON.stringify({ q: text, source: "en", target: targetLang }),
    }
  );
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.message || `HTTP ${response.status}`);
  }
  const data = await response.json();
  return data?.data?.translations?.translatedText || "";
}

// Free Google endpoint, used only to fetch romanized reading (dt=rm).
// No key required; falls back silently if blocked.
async function fetchRomanization(text, targetLang) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=rm&q=${encodeURIComponent(text)}`;
    const res = await fetch(url);
    if (!res.ok) return "";
    const data = await res.json();
    // data[0] is array of [translated, original, null, null, ..., romanization]
    const roman = data?.[0]?.map((seg) => seg?.[3]).filter(Boolean).join(" ");
    return roman || "";
  } catch {
    return "";
  }
}

export default function Translator() {
  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("ja");
  const [translated, setTranslated] = useState("");
  const [romanized, setRomanized] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    if (!RAPIDAPI_KEY) {
      setError("Missing REACT_APP_RAPIDAPI_KEY in .env");
      return;
    }
    setLoading(true); setError(""); setTranslated(""); setRomanized("");
    try {
      const [result, roman] = await Promise.all([
        translateText(trimmed, targetLang),
        NON_LATIN.has(targetLang) ? fetchRomanization(trimmed, targetLang) : Promise.resolve(""),
      ]);
      setTranslated(result);
      setRomanized(roman);
      addRecent(trimmed);
    } catch (e) {
      setError(`Translation failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!translated) return;
    navigator.clipboard.writeText(translated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const selectedLangLabel = LANGUAGES.find((l) => l.code === targetLang)?.label || "";

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-violet-400 uppercase mb-2">Tool</p>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">Text Translator</h1>
        <p className="text-slate-400 text-sm">English → any language, with a romanized reading for non-Latin scripts</p>
      </div>

      <PillList items={recents} onPick={(t) => setInputText(t)} onClear={clearRecents} label="Recent" accent="violet" />

      <div className="rounded-2xl border p-6 space-y-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">English Input</label>
          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type something in English…"
            className="w-full rounded-xl border bg-transparent text-slate-200 placeholder-slate-600 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-600 transition"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">Target Language</label>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600 transition cursor-pointer"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} style={{ background: "#12121a" }}>{l.label}</option>
            ))}
          </select>
        </div>

        <button
          onClick={handleTranslate}
          disabled={loading || !inputText.trim()}
          className="w-full py-3 rounded-xl font-display font-bold text-sm tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4)", color: "#fff" }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full spin" />
              Translating…
            </span>
          ) : (
            `Translate to ${selectedLangLabel}`
          )}
        </button>

        {error && (
          <div className="rounded-xl border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">{error}</div>
        )}

        {translated && (
          <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">{selectedLangLabel} Translation</span>
              <button onClick={handleCopy} className="text-xs font-mono text-violet-400 hover:text-violet-300 transition">
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <p className="text-slate-200 text-xl leading-relaxed mb-1">{translated}</p>
            {romanized && (
              <p className="text-sm text-cyan-400 font-mono italic">({romanized})</p>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border px-5 py-4 text-xs font-mono" style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
        <p className="text-yellow-400 mb-1 font-bold">⚡ Setup</p>
        <p>1. Sign up at <a href="https://rapidapi.com" target="_blank" rel="noreferrer" className="text-violet-400 underline">rapidapi.com</a> → subscribe to "Deep Translate" (free tier)</p>
        <p className="mt-1">2. Add your key as <code className="text-cyan-400">REACT_APP_RAPIDAPI_KEY</code> in <code className="text-cyan-400">.env</code></p>
        <p className="mt-1">3. Romanization (e.g. "arigato") is fetched automatically for Hindi, Chinese, Arabic, Japanese, Korean, Russian, Thai — no extra key needed</p>
      </div>
    </div>
  );
}
