import { useState, useCallback, useEffect } from "react";

/**
 * useRandomString
 * Demonstrates useState, useCallback, and useEffect as required.
 */
export function useRandomString({
  length = 16,
  includeUppercase = true,
  includeLowercase = true,
  includeNumbers = true,
  includeSymbols = false,
  autoRefreshSeconds = 0,   // 0 = disabled
} = {}) {
  const [string, setString] = useState("");
  const [history, setHistory] = useState([]);   // useState — tracks past strings

  // ── Build charset ──────────────────────────────────────────────────────────
  const buildCharset = useCallback(() => {           // useCallback — stable ref
    let charset = "";
    if (includeUppercase) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (includeLowercase) charset += "abcdefghijklmnopqrstuvwxyz";
    if (includeNumbers)   charset += "0123456789";
    if (includeSymbols)   charset += "!@#$%^&*()-_=+[]{}|;:,.<>?";
    return charset || "abcdefghijklmnopqrstuvwxyz"; // fallback
  }, [includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  const generate = useCallback(() => {              
    const charset = buildCharset();
    let result = "";
    const arr = new Uint32Array(length);
    window.crypto.getRandomValues(arr);
    for (let i = 0; i < length; i++) {
      result += charset[arr[i] % charset.length];
    }
    setString(result);
    setHistory((prev) => [result, ...prev].slice(0, 10)); 
  }, [buildCharset, length]);
  useEffect(() => {                                  
    generate(); 
    if (autoRefreshSeconds <= 0) return;
    const id = setInterval(generate, autoRefreshSeconds * 1000);
    return () => clearInterval(id); // cleanup
  }, [generate, autoRefreshSeconds]);

  const clearHistory = useCallback(() => setHistory([]), []);

  return { string, history, generate, clearHistory };
}
