import React, { useState, useEffect, useCallback, useRef } from "react";

// Large pool of common English words
const WORDS = [
  "the","be","to","of","and","a","in","that","have","it","for","not","on","with",
  "he","as","you","do","at","this","but","his","by","from","they","we","say","her",
  "she","or","an","will","my","one","all","would","there","their","what","so","up",
  "out","if","about","who","get","which","go","me","when","make","can","like","time",
  "no","just","him","know","take","people","into","year","your","good","some","could",
  "them","see","other","than","then","now","look","only","come","its","over","think",
  "also","back","after","use","two","how","our","work","first","well","way","even",
  "new","want","because","any","these","give","day","most","great","between","need",
  "large","often","hand","high","place","hold","turn","keep","read","open","seem",
  "write","move","change","play","small","number","off","always","show","again","same",
  "learn","plant","cover","food","sun","four","thought","let","keep","eye","door",
  "wind","long","last","three","love","put","real","power","town","fine","drive","short",
];

function generateSentence(wordCount) {
  const arr = new Uint32Array(wordCount);
  window.crypto.getRandomValues(arr);
  return Array.from(arr, (n) => WORDS[n % WORDS.length]).join(" ");
}

const LENGTHS = [
  { label: "Short", words: 15 },
  { label: "Medium", words: 30 },
  { label: "Long", words: 50 },
];

const TIMERS = [
  { label: "15s", sec: 15 },
  { label: "30s", sec: 30 },
  { label: "60s", sec: 60 },
  { label: "Off", sec: 0 },
];

export default function TypingTest() {
  const [lengthOpt, setLengthOpt] = useState(LENGTHS[1]);
  const [timerOpt, setTimerOpt] = useState(TIMERS[1]);
  const [sample, setSample] = useState(() => generateSentence(LENGTHS[1].words));
  const [input, setInput] = useState("");
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);
  const timerRef = useRef(null);

  const reset = useCallback((len = lengthOpt, tim = timerOpt) => {
    clearInterval(timerRef.current);
    setSample(generateSentence(len.words));
    setInput("");
    setStartTime(null);
    setEndTime(null);
    setTimeLeft(tim.sec > 0 ? tim.sec : null);
    inputRef.current?.focus();
  }, [lengthOpt, timerOpt]);

  // Countdown timer
  useEffect(() => {
    if (!startTime || !timerOpt.sec) return;
    setTimeLeft(timerOpt.sec);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setEndTime(Date.now());
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [startTime, timerOpt.sec]);

  const saveResult = useCallback((inputVal, end, start) => {
    const elapsed = (end - start) / 60000;
    const wordsTyped = inputVal.trim().split(/\s+/).length;
    const wpm = elapsed > 0 ? Math.round(wordsTyped / elapsed) : 0;
    const correctChars = inputVal.split("").filter((c, i) => c === sample[i]).length;
    const accuracy = inputVal.length > 0 ? Math.round((correctChars / inputVal.length) * 100) : 0;
    setHistory((prev) => [{ wpm, accuracy, date: new Date() }, ...prev].slice(0, 5));
  }, [sample]);

  const handleChange = (e) => {
    const val = e.target.value;
    if (endTime) return;

    if (!startTime && val.length > 0) setStartTime(Date.now());
    setInput(val);

    // Finished all words
    if (val.length >= sample.length) {
      clearInterval(timerRef.current);
      const end = Date.now();
      setEndTime(end);
      saveResult(val, end, startTime || end);
    }
  };

  // Live WPM
  const elapsed = startTime ? ((endTime || Date.now()) - startTime) / 60000 : 0;
  const liveWpm = startTime && elapsed > 0
    ? Math.round(input.trim().split(/\s+/).filter(Boolean).length / elapsed)
    : 0;

  const correctChars = input.split("").filter((c, i) => c === sample[i]).length;
  const accuracy = input.length > 0 ? Math.round((correctChars / input.length) * 100) : 100;

  // Save when timer runs out
  useEffect(() => {
    if (endTime && startTime && input.length > 0 && history[0]?.date?.getTime() !== endTime) {
      saveResult(input, endTime, startTime);
    }
  }, [endTime]); // eslint-disable-line

  const handleLengthChange = (opt) => {
    setLengthOpt(opt);
    reset(opt, timerOpt);
  };

  const handleTimerChange = (opt) => {
    setTimerOpt(opt);
    reset(lengthOpt, opt);
  };

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-orange-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Typing Speed Test</h1>

      {/* Options row */}
      <div className="flex flex-wrap gap-4 mb-5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Length:</span>
          {LENGTHS.map((l) => (
            <button key={l.label} onClick={() => handleLengthChange(l)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${lengthOpt.label === l.label ? "bg-orange-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
              {l.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-500">Timer:</span>
          {TIMERS.map((t) => (
            <button key={t.label} onClick={() => handleTimerChange(t)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${timerOpt.label === t.label ? "bg-orange-600 text-white" : "bg-slate-800 text-slate-400 hover:bg-slate-700"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border p-6 space-y-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {/* Sample text with char highlighting */}
        <p className="font-mono text-base leading-relaxed select-none break-all">
          {sample.split("").map((char, i) => {
            let cls = "text-slate-600";
            if (i < input.length) cls = input[i] === char ? "text-emerald-400" : "text-red-400 bg-red-900/30 rounded";
            else if (i === input.length) cls = "text-white underline decoration-orange-400";
            return <span key={i} className={cls}>{char}</span>;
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

        {/* Live stats row */}
        <div className="flex items-center justify-between">
          <div className="flex gap-5 text-sm font-mono">
            <span className="text-orange-400">{endTime ? (history[0]?.wpm ?? 0) : liveWpm} WPM</span>
            <span className="text-slate-500">{accuracy}% acc</span>
            {timerOpt.sec > 0 && timeLeft !== null && (
              <span className={timeLeft <= 5 ? "text-red-400" : "text-slate-500"}>
                {timeLeft}s
              </span>
            )}
          </div>
          <button onClick={() => reset()} className="px-4 py-2 rounded-lg text-xs font-mono text-white"
            style={{ background: "linear-gradient(135deg,#f97316,#dc2626)" }}>
            {endTime ? "Try Again" : "New Text"}
          </button>
        </div>

        {endTime && (
          <div className="rounded-xl border p-4 text-center" style={{ borderColor: "var(--border)", background: "#0d0d15" }}>
            <p className="text-3xl font-display font-bold text-orange-300">{history[0]?.wpm ?? 0} WPM</p>
            <p className="text-xs text-slate-500 font-mono mt-1">{history[0]?.accuracy ?? 0}% accuracy</p>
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
