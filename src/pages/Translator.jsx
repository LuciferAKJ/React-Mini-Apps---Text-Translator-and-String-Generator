import React, { useState } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

const LANGUAGES = [
  { code: "hi",    label: "Hindi",               latin: false },
  { code: "fr",    label: "French",              latin: true  },
  { code: "de",    label: "German",              latin: true  },
  { code: "es",    label: "Spanish",             latin: true  },
  { code: "zh-CN", label: "Chinese (Simplified)", latin: false },
  { code: "ar",    label: "Arabic",              latin: false },
  { code: "ja",    label: "Japanese",            latin: false },
  { code: "ko",    label: "Korean",              latin: false },
  { code: "pt",    label: "Portuguese",          latin: true  },
  { code: "ru",    label: "Russian",             latin: false },
  { code: "it",    label: "Italian",             latin: true  },
  { code: "nl",    label: "Dutch",               latin: true  },
  { code: "tr",    label: "Turkish",             latin: true  },
  { code: "pl",    label: "Polish",              latin: true  },
  { code: "th",    label: "Thai",                latin: false },
  { code: "he",    label: "Hebrew",              latin: false },
  { code: "bn",    label: "Bengali",             latin: false },
  { code: "uk",    label: "Ukrainian",           latin: false },
];

const RAPIDAPI_KEY   = process.env.REACT_APP_RAPIDAPI_KEY || "";
const RAPIDAPI_HOST = "deep-translate1.p.rapidapi.com";
// Make sure to add this to your .env file
const ANTHROPIC_API_KEY = process.env.REACT_APP_ANTHROPIC_API_KEY || ""; 

// ── Main translation via RapidAPI ─────────────────────────────────────────────
async function translateText(text, targetLang) {
  const res = await fetch("https://deep-translate1.p.rapidapi.com/language/translate/v2", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "X-RapidAPI-Key": RAPIDAPI_KEY,
      "X-RapidAPI-Host": RAPIDAPI_HOST,
    },
    body: JSON.stringify({ q: text, source: "en", target: targetLang }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.message || `HTTP ${res.status}`);
  }
  const data = await res.json();
  return data?.data?.translations?.translatedText || "";
}

// ── Romanization via Claude API ───────────────────────────────────────────────
async function getRomanization(englishText, translatedText, langLabel) {
  if (!ANTHROPIC_API_KEY) {
    throw new Error("Missing Anthropic API Key");
  }

  const prompt = `You are a pronunciation guide. The user translated this English text into ${langLabel}.

English: "${englishText}"
${langLabel}: "${translatedText}"

Return ONLY a JSON object (no markdown, no explanation, no backticks) with this exact shape:
{
  "full": "the full romanized pronunciation of the ${langLabel} text, written in English letters exactly like Google Translate shows (e.g. 'Arigatō', 'Konnichiwa', 'Dhanyavaad', 'Shukran', 'Spasibo', 'Xièxie')",
  "words": [
    { "en": "english word or phrase", "script": "${langLabel} script", "roman": "how to pronounce it" }
  ]
}

Rules:
- "full" must be how an English speaker would pronounce the entire translated sentence
- Each entry in "words" maps one English word/phrase to its ${langLabel} translation + pronunciation
- "roman" must NEVER just copy the script — it must be readable English letters
- Keep "words" to max 8 entries (merge short words if needed)
- If the language already uses Latin script (French, German, Spanish etc.), set "full" to the translated text itself and "roman" to the same`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { 
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
      "dangerously-allow-developer-stream-in-browser": "true" // Required by Anthropic for client-side evaluation
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-latest", // Fixed model identifier
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Romanization failed: ${res.status} - ${errText}`);
  }
  
  const data = await res.json();
  const raw = data.content?.find((b) => b.type === "text")?.text || "";
  const clean = raw.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ─────────────────────────────────────────────────────────────────────────────

export default function Translator() {
  const [inputText, setInputText]   = useState("");
  const [targetLang, setTargetLang] = useState("ja");
  const [result, setResult]         = useState(null);   
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState("");
  const [copied, setCopied]         = useState(false);
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const selectedLang = LANGUAGES.find((l) => l.code === targetLang) || LANGUAGES[0];

  const handleTranslate = async () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    if (!RAPIDAPI_KEY) { setError("Missing REACT_APP_RAPIDAPI_KEY in .env"); return; }

    setLoading(true); setError(""); setResult(null);
    try {
      // Step 1: translate
      const translated = await translateText(trimmed, targetLang);

      // Step 2: get romanization + word breakdown from Claude
      let roman = { full: "", words: [] };
      try {
        roman = await getRomanization(trimmed, translated, selectedLang.label);
      } catch (romanErr) {
        // Log the error here to see exactly what Claude's API complained about!
        console.error("Romanization background error:", romanErr);
      }

      setResult({ translated, roman });
      addRecent(trimmed);
    } catch (e) {
      setError(`Translation failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <div className="mb-8">
        <p className="text-xs font-mono tracking-widest text-violet-400 uppercase mb-2">Tool</p>
        <h1 className="font-display text-4xl font-extrabold text-white mb-2">Text Translator</h1>
        <p className="text-slate-400 text-sm">
          English → any language · translated script · pronunciation · word-by-word breakdown
        </p>
      </div>

      <PillList items={recents} onPick={(t) => setInputText(t)} onClear={clearRecents} label="Recent" accent="violet" />

      <div className="rounded-2xl border p-6 space-y-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {/* Input */}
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

        {/* Language picker */}
        <div>
          <label className="block text-xs font-mono text-slate-500 mb-2 uppercase tracking-widest">Target Language</label>
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} style={{ background: "#12121a" }}>{l.label}</option>
            ))}
          </select>
        </div>

        {/* Button */}
        <button
          onClick={handleTranslate}
          disabled={loading || !inputText.trim()}
          className="w-full py-3 rounded-xl font-display font-bold text-sm tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: "linear-gradient(135deg,#7c3aed,#06b6d4)", color: "#fff" }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full spin" />
              Translating…
            </span>
          ) : `Translate to ${selectedLang.label}`}
        </button>

        {error && (
          <div className="rounded-xl border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">{error}</div>
        )}

        {/* ── Results ─────────────────────────────────────────────────────── */}
        {result && (
          <div className="space-y-4">
            <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border)" }}>
              {/* English */}
              <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">English</p>
                <p className="text-slate-300 text-sm">{inputText.trim()}</p>
              </div>

              {/* Translated Script */}
              <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[10px] font-mono text-violet-400 uppercase tracking-widest">{selectedLang.label}</p>
                  <button onClick={() => copy(result.translated)} className="text-[10px] font-mono text-slate-500 hover:text-violet-300">
                    {copied ? "✓ Copied" : "Copy"}
                  </button>
                </div>
                <p className="text-white text-xl leading-relaxed">{result.translated}</p>
              </div>

              {/* Pronunciation */}
              {result.roman?.full && (
                <div className="px-4 py-3" style={{ background: "#0a0a12" }}>
                  <p className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest mb-1">Pronunciation</p>
                  <p className="text-cyan-300 text-base font-mono italic">{result.roman.full}</p>
                </div>
              )}
            </div>

            {/* Word-by-word breakdown */}
            {result.roman?.words?.length > 0 && (
              <div className="rounded-xl border p-4" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-3">Word-by-word breakdown</p>
                <div className="flex flex-wrap gap-2">
                  {result.roman.words.map((w, i) => (
                    <div key={i} className="rounded-xl border px-3 py-2.5 text-center min-w-[90px] flex-1"
                      style={{ borderColor: "var(--border)", background: "var(--surface)", maxWidth: "160px" }}>
                      <p className="text-[10px] text-slate-500 font-mono mb-1">{w.en}</p>
                      <p className="text-white text-base font-medium leading-snug mb-1">{w.script}</p>
                      <p className="text-[11px] text-cyan-400 font-mono italic">{w.roman}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-slate-700 font-mono mt-3">
                  English · {selectedLang.label} script · how to say it
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}