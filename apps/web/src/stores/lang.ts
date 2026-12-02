import { create } from "zustand";
import { Lang } from "../i18n/translations";

interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

const stored = (localStorage.getItem("vitalink_lang") as Lang) || "pt";

export const useLangStore = create<LangState>((set, get) => ({
  lang: stored === "en" ? "en" : "pt",
  setLang: (lang) => { localStorage.setItem("vitalink_lang", lang); set({ lang }); },
  toggle: () => { const next = get().lang === "pt" ? "en" : "pt"; localStorage.setItem("vitalink_lang", next); set({ lang: next }); }
}));
