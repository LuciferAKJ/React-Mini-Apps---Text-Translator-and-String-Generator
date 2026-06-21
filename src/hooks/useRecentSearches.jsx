import { useState, useCallback } from "react";
export function useRecentSearches(max = 6) {
  const [recents, setRecents] = useState([]);
  const addRecent = useCallback((value) => {
    if (!value || !value.trim()) return;
    setRecents((prev) => {
      const next = [value, ...prev.filter((v) => v.toLowerCase() !== value.toLowerCase())];
      return next.slice(0, max);
    });
  }, [max]);
  const clearRecents = useCallback(() => setRecents([]), []);
  return { recents, addRecent, clearRecents };
}
