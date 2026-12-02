import { useLangStore } from "../stores/lang";
import { translations } from "./translations";

export function useI18n() {
  const lang = useLangStore(s => s.lang);
  const setLang = useLangStore(s => s.setLang);
  const toggle = useLangStore(s => s.toggle);
  const t = (key: string, vars?: Record<string, string | number>) => {
    let val = translations[lang][key] || translations.en[key] || key;
    if (vars) for (const [k, v] of Object.entries(vars)) val = val.replace(`{${k}}`, String(v));
    return val;
  };
  return { t, lang, setLang, toggle };
}
