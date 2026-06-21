import React, { useState } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

const RAW_KEY = process.env.REACT_APP_TMDB_KEY || "";
const IS_BEARER = RAW_KEY.length > 40;

function buildUrl(path, params = {}) {
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  if (!IS_BEARER) url.searchParams.set("api_key", RAW_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url.toString();
}

function authHeaders() {
  return IS_BEARER ? { Authorization: `Bearer ${RAW_KEY}` } : {};
}

export default function MovieSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const search = async (q) => {
    const term = (q ?? query).trim();
    if (!term) return;
    if (!RAW_KEY) return setError("Missing REACT_APP_TMDB_KEY in .env");
    setLoading(true); setError(""); setResults([]); setSelected(null);
    try {
      const res = await fetch(
        buildUrl("/search/movie", { query: term, include_adult: "false" }),
        { headers: authHeaders() }
      );
      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid key — check you're using the v4 Read Access Token (long string) OR v3 API Key (32 chars)");
        throw new Error(`Request failed (${res.status})`);
      }
      const data = await res.json();
      setResults(data.results || []);
      addRecent(term);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const openDetails = async (movie) => {
    setSelected(movie);
    setDetails(null);
    try {
      const res = await fetch(buildUrl(`/movie/${movie.id}`, { append_to_response: "credits" }), { headers: authHeaders() });
      if (res.ok) setDetails(await res.json());
    } catch { /* silent */ }
  };

  return (
    <>
      <div className="fade-up max-w-3xl mx-auto">
        <p className="text-xs font-mono tracking-widest text-amber-400 uppercase mb-2">Tool</p>
        <h1 className="font-display text-4xl font-extrabold text-white mb-6">Movie Search</h1>

        <PillList items={recents} onPick={(t) => { setQuery(t); search(t); }} onClear={clearRecents} label="Recent" accent="amber" />

        <div className="flex gap-2 mb-6">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && search()}
            placeholder="Search a movie…"
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            style={{ borderColor: "var(--border)" }}
          />
          <button onClick={() => search()} disabled={loading}
            className="px-5 rounded-xl font-display font-bold text-sm text-white disabled:opacity-40"
            style={{ background: "linear-gradient(135deg,#f59e0b,#dc2626)" }}>
            {loading ? "…" : "Search"}
          </button>
        </div>

        {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {results.map((m) => (
            <button key={m.id} onClick={() => openDetails(m)}
              className="text-left rounded-xl border overflow-hidden hover:border-amber-600 transition" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
              {m.poster_path ? (
                <img src={`https://image.tmdb.org/t/p/w300${m.poster_path}`} alt={m.title} className="w-full aspect-[2/3] object-cover" />
              ) : (
                <div className="w-full aspect-[2/3] flex items-center justify-center text-slate-600 text-xs">No image</div>
              )}
              <div className="p-3">
                <p className="text-sm font-semibold text-white truncate">{m.title}</p>
                <p className="text-xs text-slate-500">{m.release_date?.slice(0, 4) || "—"} · ⭐ {m.vote_average?.toFixed(1)}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Detail Modal Layer (Safely outside the animated .fade-up layout flow) */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={() => setSelected(null)}>
          <div onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl border max-h-[85vh] overflow-y-auto"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            {selected.backdrop_path && (
              <img src={`https://image.tmdb.org/t/p/w780${selected.backdrop_path}`} alt="" className="w-full aspect-video object-cover" />
            )}
            <div className="p-6">
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-white">{selected.title}</h2>
                <button onClick={() => setSelected(null)} className="text-slate-500 hover:text-white shrink-0">✕</button>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-1 mb-3">
                {selected.release_date} · ⭐ {selected.vote_average?.toFixed(1)}
                {details?.runtime ? ` · ${details.runtime} min` : ""}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{selected.overview || "No overview available."}</p>
              {details?.genres?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {details.genres.map((g) => (
                    <span key={g.id} className="text-xs font-mono px-2.5 py-1 rounded-full bg-amber-900/30 text-amber-300">{g.name}</span>
                  ))}
                </div>
              )}
              {details?.credits?.cast?.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">Cast</p>
                  <p className="text-sm text-slate-400">{details.credits.cast.slice(0, 5).map((c) => c.name).join(", ")}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}