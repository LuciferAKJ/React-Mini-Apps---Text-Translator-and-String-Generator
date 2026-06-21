import React, { useState } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

export default function GithubViewer() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { recents, addRecent, clearRecents } = useRecentSearches();

  const search = async (name) => {
    const u = (name ?? username).trim();
    if (!u) return;
    setLoading(true); setError(""); setUser(null); setRepos([]);
    try {
      const [ur, rr] = await Promise.all([
        fetch(`https://api.github.com/users/${u}`),
        fetch(`https://api.github.com/users/${u}/repos?sort=updated&per_page=6`),
      ]);
      if (!ur.ok) throw new Error("User not found");
      setUser(await ur.json());
      setRepos(rr.ok ? await rr.json() : []);
      addRecent(u);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-slate-300 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">GitHub Profile</h1>

      <PillList items={recents} onPick={(u) => { setUsername(u); search(u); }} onClear={clearRecents} label="Recent" accent="slate" />

      <div className="flex gap-2 mb-6">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && search()}
          placeholder="GitHub username…"
          className="flex-1 rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          style={{ borderColor: "var(--border)" }}
        />
        <button onClick={() => search()} disabled={loading}
          className="px-5 rounded-xl font-display font-bold text-sm text-white disabled:opacity-40 bg-slate-700 hover:bg-slate-600">
          {loading ? "…" : "Find"}
        </button>
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      {user && (
        <>
          <div className="rounded-2xl border p-6 flex gap-5 items-center mb-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <img src={user.avatar_url} alt="" className="w-20 h-20 rounded-full border-2 border-slate-700" />
            <div>
              <p className="text-xl font-display font-bold text-white">{user.name || user.login}</p>
              <p className="text-slate-500 text-sm">@{user.login}</p>
              {user.bio && <p className="text-slate-400 text-sm mt-1">{user.bio}</p>}
              <div className="flex gap-4 mt-2 text-xs text-slate-500 font-mono">
                <span>{user.followers} followers</span>
                <span>{user.public_repos} repos</span>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {repos.map((r) => (
              <a key={r.id} href={r.html_url} target="_blank" rel="noreferrer"
                className="rounded-xl border p-4 hover:border-slate-500 transition" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
                <p className="text-sm font-semibold text-white truncate">{r.name}</p>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{r.description || "No description"}</p>
                <div className="flex gap-3 mt-2 text-xs text-slate-500">
                  {r.language && <span>{r.language}</span>}
                  <span>⭐ {r.stargazers_count}</span>
                </div>
              </a>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
