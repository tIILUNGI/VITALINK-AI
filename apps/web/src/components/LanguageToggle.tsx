import { useI18n } from "../i18n/useI18n";

export default function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const { lang, setLang } = useI18n();
  const base = dark ? "border-white/20 text-blue-100" : "border-slate-300 text-slate-600";
  const active = dark ? "bg-white text-[#0b2a4a]" : "bg-[#0b2a4a] text-white border-[#0b2a4a]";
  return (
    <div className={`inline-flex rounded-md border overflow-hidden text-xs font-semibold ${dark ? "border-white/20" : "border-slate-300"}`}>
      <button onClick={() => setLang("pt")} className={`px-2.5 py-1.5 ${lang === "pt" ? active : base}`}>PT</button>
      <button onClick={() => setLang("en")} className={`px-2.5 py-1.5 ${lang === "en" ? active : base}`}>EN</button>
    </div>
  );
}
