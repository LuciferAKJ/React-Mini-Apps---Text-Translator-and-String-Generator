import React, { useState, useEffect, useCallback, useRef } from "react";

const SAMPLES = [
  "The quick brown fox jumps over the lazy dog while the sun sets behind the mountains.",
  "Programming is the art of telling another human what one wants the computer to do.",
  "React lets you build user interfaces out of individual pieces called components.",
  "Success is not final, failure is not fatal, it is the courage to continue that counts.",
  "Practice makes progress, not perfection, and every expert was once a beginner.",
];

export default function TypingTest() {
  const [sample, setSample] = useState(SAMPLES[0]);
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  const reset = useCallback(() => {
    setSample(SAMPLES[Math.floor(Math.random() * SAMPLES.length)]);
    setInput("");
    setStartTime(null);
    setEndTime(null);
    inputRef.current?.focus();
  }, []);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    if (!startTime && val.length > 0) setStartTime(Date.now());
    setInput(val);
    if (val.length >= sample.length) {
      const end = Date.now();
      setEndTime(end);
      const minutes = (end - (startTime || end)) / 60000;
      const words = sample.split(" ").length;
      const wpm = minutes > 0 ? Math.round(words / minutes) : 0;
      const correctChars = val.split("").filter((c, i) => c === sample[i]).length;
      const accuracy = Math.round((correctChars / sample.length) * 100);
      setHistory((prev) => [{ wpm, accuracy, date: new Date() }, ...prev].slice(0, 5));
    }
  };

  const elapsedSec = startTime ? ((endTime || Date.now()) - startTime) / 1000 : 0;
  const liveWpm = startTime && elapsedSec > 0
    ? Math.round((input.trim().split(/\s+/).length / elapsedSec) * 60)
    : 0;

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-orange-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Typing Speed Test</h1>

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {/* Sample text with live diff highlighting */}
        <p className="font-mono text-base leading-relaxed select-none">
          {sample.split("").map((char, i) => {
            let color = "text-slate-600";
            if (i < input.length) color = input[i] === char ? "text-emerald-400" : "text-red-400 bg-red-900/30";
            else if (i === input.length) color = "text-white border-b-2 border-orange-400";
            return <span key={i} className={color}>{char}</span>;
          })}
        </p>

        <textarea
          ref={inputRef}
          value={input}
          onChange={handleChange}
          disabled={!!endTime}
          rows={3}
          placeholder="Start typing here…"
          className="w-full rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-orange-500 disabled:opacity-50"
          style={{ borderColor: "var(--border)" }}
        />

        <div className="flex items-center justify-between">
          <div className="flex gap-4 text-sm font-mono">
            <span className="text-orange-400">{endTime ? history[0]?.wpm : liveWpm} WPM</span>
            <span className="text-slate-500">{elapsedSec.toFixed(1)}s</span>
          </div>
          <button onClick={reset} className="px-4 py-2 rounded-lg text-xs font-mono text-white" style={{ background: "linear-gradient(135deg,#f97316,#dc2626)" }}>
            {endTime ? "Try Again" : "New Text"}
          </button>
        </div>

        {endTime && (
          <div className="rounded-xl border p-4 text-center" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
            <p className="text-3xl font-display font-bold text-orange-300">{history[0]?.wpm} WPM</p>
            <p className="text-xs text-slate-500 font-mono mt-1">{history[0]?.accuracy}% accuracy</p>
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="mt-5 rounded-xl border divide-y" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          {history.map((h, i) => (
            <div key={i} className="flex justify-between px-4 py-2.5 text-xs font-mono text-slate-400" style={{ borderColor: "var(--border)" }}>
              <span>{h.date.toLocaleTimeString()}</span>
              <span className="text-orange-400">{h.wpm} WPM</span>
              <span>{h.accuracy}% acc</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
