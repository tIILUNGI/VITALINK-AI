import { useI18n } from "../i18n/useI18n";

export default function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useI18n();
  const base = dark ? "border-white/15 text-white/55 hover:text-white" : "border-[#111318]/15 text-[#111318]/55 hover:text-[#111318]";
  const active = dark ? "bg-white text-[#05070d]" : "bg-[#05070d] text-white border-[#05070d]";
  return (
    <div role="group" aria-label="Language" className={`inline-flex rounded-full border overflow-hidden text-[11px] font-semibold ${dark ? "border-white/15" : "border-[#111318]/15"}`}>
      <button type="button" onClick={() => setLang("pt")} aria-pressed={lang === "pt"} lang="pt" className={`px-2.5 py-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5ea2ff] ${lang === "pt" ? active : base}`}>PT</button>
      <button type="button" onClick={() => setLang("en")} aria-pressed={lang === "en"} lang="en" className={`px-2.5 py-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5ea2ff] ${lang === "en" ? active : base}`}>EN</button>
    </div>
  );
}
