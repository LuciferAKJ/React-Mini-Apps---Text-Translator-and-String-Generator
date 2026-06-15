import React, { useState } from "react";

const LANGUAGES = [
  { code: "hi", label: "Hindi" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "es", label: "Spanish" },
  { code: "zh", label: "Chinese (Simplified)" },
  { code: "ar", label: "Arabic" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "it", label: "Italian" },
  { code: "nl", label: "Dutch" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" },
  { code: "sv", label: "Swedish" },
];
const RAPIDAPI_KEY = process.env.REACT_APP_RAPIDAPI_KEY;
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
      body: JSON.stringify({
        q: text,
        source: "en",
        target: targetLang,
      }),
    }
  );

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data?.data?.translations?.translatedText || "";
}

export default function Translator() {
  const [inputText, setInputText] = useState("");
  const [targetLang, setTargetLang] = useState("hi");
  const [translated, setTranslated] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    if (!RAPIDAPI_KEY) {
  setError("RapidAPI key is missing.");
  return;
}
    setLoading(true);
    setError("");
    setTranslated("");
    try {
      const result = await translateText(trimmed, targetLang);
      setTranslated(result);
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

  const selectedLangLabel =
    LANGUAGES.find((l) => l.code === targetLang)?.label || "";

  return (
    <div className="fade-up max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-violet-400 uppercase mb-2">
          Task 1
        </p>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">
          Text Translator
        </h1>
        <p className="text-slate-400 text-sm">
          English → Any language, powered by{" "}
          <a
            href="https://rapidapi.com/gatzuma/api/deep-translate1"
            target="_blank"
            rel="noreferrer"
            className="text-violet-400 hover:underline"
          >
            Deep Translate (RapidAPI)
          </a>
        </p>
      </div>

      {/* Card */}
      <div
        className="rounded-2xl border p-6 space-y-5"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}
      >
        {/* Source */}
        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">
            English Input
          </label>
          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type something in English…"
            className="w-full rounded-xl border bg-transparent text-slate-200 placeholder-slate-600 px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-600 transition"
            style={{ borderColor: "var(--border)" }}
          />
        </div>

        {/* Target Language */}
        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">
            Target Language
          </label>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600 transition cursor-pointer"
            style={{
              borderColor: "var(--border)",
              background: "var(--surface)",
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} style={{ background: "#12121a" }}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {/* Translate Button */}
        <button
          onClick={handleTranslate}
          disabled={loading || !inputText.trim()}
          className="w-full py-3 rounded-xl font-display font-bold text-sm tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: "linear-gradient(135deg,#7c3aed,#06b6d4)",
            color: "#fff",
          }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span
                className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full spin"
              />
              Translating…
            </span>
          ) : (
            `Translate to ${selectedLangLabel}`
          )}
        </button>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Output */}
        {translated && (
          <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                {selectedLangLabel} Translation
              </span>
              <button
                onClick={handleCopy}
                className="text-xs font-mono text-violet-400 hover:text-violet-300 transition"
              >
                {copied ? "✓ Copied" : "Copy"}
              </button>
            </div>
            <p className="text-slate-200 text-base leading-relaxed">{translated}</p>
          </div>
        )}
      </div>
    </div>
  );
}
