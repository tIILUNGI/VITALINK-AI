import { useI18n } from "../i18n/useI18n";

export default function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useI18n();
  const base = dark ? "border-white/15 text-white/55 hover:text-white" : "border-[#111318]/15 text-[#111318]/55 hover:text-[#111318]";
  const active = dark ? "bg-white text-[#05070d]" : "bg-[#05070d] text-white border-[#05070d]";
  return (
    <div className={`inline-flex rounded-full border overflow-hidden text-[11px] font-semibold ${dark ? "border-white/15" : "border-[#111318]/15"}`}>
      <button onClick={() => setLang("pt")} className={`px-2.5 py-1.5 ${lang === "pt" ? active : base}`}>PT</button>
      <button onClick={() => setLang("en")} className={`px-2.5 py-1.5 ${lang === "en" ? active : base}`}>EN</button>
    </div>
  );
}
