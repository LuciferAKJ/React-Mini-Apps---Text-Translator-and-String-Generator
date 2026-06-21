import React from "react";

export default function PillList({ items, onPick, onClear, label = "Recent", accent = "violet" }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">{label}</span>
        {onClear && (
          <button onClick={onClear} className="text-xs font-mono text-slate-600 hover:text-red-400 transition">
            Clear
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <button
            key={`${item}-${i}`}
            onClick={() => onPick(item)}
            className={`text-xs font-mono px-3 py-1.5 rounded-full border text-slate-300 hover:text-white hover:border-${accent}-500 transition`}
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}
