// Stage 19: app-wide language (English / Myanmar).
// The choice is kept on this device only (localStorage), so there is no
// database or rules change. English is the default.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import "@fontsource/noto-sans-myanmar/400.css";
import "@fontsource/noto-sans-myanmar/600.css";
import { STRINGS } from "./strings";

const KEY = "campushub.lang";
const LANGS = ["en", "my"];

function readSaved() {
  try {
    const v = window.localStorage.getItem(KEY);
    return LANGS.includes(v) ? v : "en";
  } catch {
    return "en"; // private mode or blocked storage: just use English
  }
}

const LanguageContext = createContext({ lang: "en", setLang: () => {}, t: (k) => k });

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readSaved);

  const setLang = useCallback((next) => {
    if (!LANGS.includes(next)) return;
    setLangState(next);
    try {
      window.localStorage.setItem(KEY, next);
    } catch {
      // Not saved on this device; the switch still works for this visit.
    }
  }, []);

  // Screen readers and search engines read the page in the right language.
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Call t with a key such as "login.title"; pass { name: "Aye" } to fill "{name}".
  // A missing Myanmar word falls back to English, so nothing is ever blank.
  const t = useCallback(
    (key, vars) => {
      let s = STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useLang = () => useContext(LanguageContext);
