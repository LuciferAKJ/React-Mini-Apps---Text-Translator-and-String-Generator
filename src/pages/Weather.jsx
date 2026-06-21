import React, { useState, useCallback, useRef } from "react";
import PillList from "../components/PillList";
import { useRecentSearches } from "../hooks/useRecentSearches";

const KEY = process.env.REACT_APP_OPENWEATHER_KEY;

export default function Weather() {
  const [city, setCity] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [activeDay, setActiveDay] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const debounceRef = useRef(null);
  const { recents, addRecent, clearRecents } = useRecentSearches();

  // City autocomplete via OpenWeather Geocoding API
  const fetchSuggestions = useCallback((text) => {
    clearTimeout(debounceRef.current);
    if (!text.trim() || !KEY) { setSuggestions([]); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(text)}&limit=5&appid=${KEY}`
        );
        if (!res.ok) return;
        const data = await res.json();
        setSuggestions(data);
      } catch { /* silent */ }
    }, 300);
  }, []);

  const handleInput = (val) => {
    setCity(val);
    fetchSuggestions(val);
  };

  const runSearch = async (queryCity, coords) => {
    if (!queryCity?.trim() && !coords) return;
    if (!KEY) return setError("Missing REACT_APP_OPENWEATHER_KEY in .env");
    setLoading(true); setError(""); setCurrent(null); setForecast([]); setSuggestions([]);
    try {
      const locQuery = coords
        ? `lat=${coords.lat}&lon=${coords.lon}`
        : `q=${encodeURIComponent(queryCity)}`;

      const [curRes, fcRes] = await Promise.all([
        fetch(`https://api.openweathermap.org/data/2.5/weather?${locQuery}&units=metric&appid=${KEY}`),
        fetch(`https://api.openweathermap.org/data/2.5/forecast?${locQuery}&units=metric&appid=${KEY}`),
      ]);
      if (!curRes.ok) throw new Error(curRes.status === 404 ? "City not found" : "Request failed");
      const curData = await curRes.json();
      const fcData = await fcRes.json();

      setCurrent(curData);
      setActiveDay(0);

      // group 3-hourly forecast into daily buckets (noon snapshot + min/max)
      const byDay = {};
      (fcData.list || []).forEach((entry) => {
        const day = entry.dt_txt.split(" ")[0];
        if (!byDay[day]) byDay[day] = [];
        byDay[day].push(entry);
      });
      const days = Object.entries(byDay).slice(0, 5).map(([day, entries]) => {
        const temps = entries.map((e) => e.main.temp);
        const noon = entries.find((e) => e.dt_txt.includes("12:00:00")) || entries[Math.floor(entries.length / 2)];
        return {
          date: day,
          min: Math.round(Math.min(...temps)),
          max: Math.round(Math.max(...temps)),
          icon: noon.weather[0].icon,
          desc: noon.weather[0].description,
          hourly: entries,
        };
      });
      setForecast(days);
      addRecent(curData.name);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  const dayLabel = (dateStr) =>
    new Date(dateStr).toLocaleDateString(undefined, { weekday: "short", day: "numeric" });

  const active = forecast[activeDay];

  return (
    <div className="fade-up max-w-2xl mx-auto">
      <p className="text-xs font-mono tracking-widest text-sky-400 uppercase mb-2">Tool</p>
      <h1 className="font-display text-4xl font-extrabold text-white mb-6">Weather</h1>

      <PillList items={recents} onPick={(c) => { setCity(c); runSearch(c); }} onClear={clearRecents} label="Recent" accent="sky" />

      {/* Search with autocomplete */}
      <div className="relative mb-6">
        <div className="flex gap-2">
          <input
            value={city}
            onChange={(e) => handleInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runSearch(city)}
            placeholder="Enter city name…"
            className="flex-1 rounded-xl border bg-transparent text-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
            style={{ borderColor: "var(--border)" }}
          />
          <button onClick={() => runSearch(city)} disabled={loading}
            className="px-5 rounded-xl font-display font-bold text-sm text-white disabled:opacity-40"
            style={{ background: "linear-gradient(135deg,#0ea5e9,#7c3aed)" }}>
            {loading ? "…" : "Search"}
          </button>
        </div>

        {suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-xl border overflow-hidden"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => { setCity(`${s.name}, ${s.country}`); setSuggestions([]); runSearch(null, { lat: s.lat, lon: s.lon }); }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-300 hover:bg-sky-900/30 transition"
              >
                {s.name}{s.state ? `, ${s.state}` : ""}, {s.country}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

      {current && (
        <>
          {/* Current weather */}
          <div className="rounded-2xl border p-8 text-center mb-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <p className="text-slate-400 text-sm">{current.name}, {current.sys.country}</p>
            <img src={`https://openweathermap.org/img/wn/${current.weather[0].icon}@2x.png`} alt="" className="mx-auto w-24" />
            <p className="text-5xl font-display font-bold text-white">{Math.round(current.main.temp)}°C</p>
            <p className="text-slate-400 capitalize mb-4">{current.weather[0].description}</p>
            <div className="flex justify-center gap-6 text-sm text-slate-400">
              <span>Feels {Math.round(current.main.feels_like)}°</span>
              <span>Humidity {current.main.humidity}%</span>
              <span>Wind {current.wind.speed} m/s</span>
            </div>
          </div>

          {/* 5-day forecast tabs */}
          {forecast.length > 0 && (
            <div className="rounded-2xl border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-3">5-Day Forecast</p>
              <div className="grid grid-cols-5 gap-2 mb-5">
                {forecast.map((d, i) => (
                  <button
                    key={d.date}
                    onClick={() => setActiveDay(i)}
                    className={`rounded-xl px-2 py-3 text-center transition-all ${
                      activeDay === i ? "bg-sky-600/30 border border-sky-500" : "border hover:border-sky-700"
                    }`}
                    style={{ borderColor: activeDay === i ? undefined : "var(--border)" }}
                  >
                    <p className="text-[11px] text-slate-400 font-mono mb-1">{dayLabel(d.date)}</p>
                    <img src={`https://openweathermap.org/img/wn/${d.icon}.png`} alt="" className="w-8 h-8 mx-auto" />
                    <p className="text-xs text-white font-semibold">{d.max}°</p>
                    <p className="text-[11px] text-slate-500">{d.min}°</p>
                  </button>
                ))}
              </div>

              {/* Hourly breakdown for selected day */}
              {active && (
                <div>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-2">
                    {dayLabel(active.date)} · {active.desc}
                  </p>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {active.hourly.map((h, i) => (
                      <div key={i} className="shrink-0 text-center rounded-lg px-3 py-2 border" style={{ borderColor: "var(--border)" }}>
                        <p className="text-[11px] text-slate-500 font-mono">{h.dt_txt.slice(11, 16)}</p>
                        <img src={`https://openweathermap.org/img/wn/${h.weather[0].icon}.png`} alt="" className="w-7 h-7 mx-auto" />
                        <p className="text-xs text-white">{Math.round(h.main.temp)}°</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
