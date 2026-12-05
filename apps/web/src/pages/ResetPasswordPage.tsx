import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { post } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import BrandLogo from "../components/BrandLogo";

export default function ResetPasswordPage() {
  const [sp] = useSearchParams();
  const token = sp.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState(false);
  const { t } = useI18n();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      await post("/auth/reset-password", { token, password, confirmPassword: confirm });
      setOk(true);
    } catch (err: any) { setError(err.message || t("reset.invalid")); } finally { setLoading(false); }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070d] text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-40 -top-52 h-[620px] w-[620px] rounded-full bg-[#1d6bff]/20 blur-[140px]" />
        <div className="absolute -left-52 bottom-0 h-[520px] w-[520px] rounded-full bg-[#0a2e73]/30 blur-[140px]" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <Link to="/"><BrandLogo dark /></Link>
          <div className="flex items-center gap-3">
            <LanguageToggle dark />
            <Link to="/login" className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-[12px] text-white/70 transition hover:bg-white/[0.1] hover:text-white">
              <ArrowLeft size={13} /> {t("reset.back")}
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center py-10">
          <div className="w-full max-w-xl mx-auto overflow-hidden rounded-[28px] border border-white/10 shadow-[0_60px_140px_-60px_rgba(0,0,0,0.9)] bg-[#f4f2ec] text-[#111318] p-7 sm:p-10">
            <div className="vl-kicker">{t("reset.kicker")}</div>
            <h1 className="mt-4 text-[30px] font-semibold tracking-[-0.04em]">{t("reset.title")}</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-[#111318]/50">{t("reset.desc")}</p>

            {!token ? (
              <div className="mt-7 space-y-4">
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{t("reset.invalid")}</div>
                <Link to="/forgot-password" className="vl-btn-primary w-full">{t("forgot.title")}</Link>
              </div>
            ) : ok ? (
              <div className="mt-7 space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex gap-3">
                  <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-[13px] text-emerald-800 leading-relaxed">{t("reset.success")}</div>
                </div>
                <Link to="/login" className="vl-btn-primary w-full">{t("reset.back")}</Link>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-7 space-y-4">
                <div><label htmlFor="reset-password" className="vl-label">{t("register.password")}</label><input id="reset-password" name="password" type="password" autoComplete="new-password" className="vl-input" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /></div>
                <div><label htmlFor="reset-confirm" className="vl-label">{t("register.confirm")}</label><input id="reset-confirm" name="confirmPassword" type="password" autoComplete="new-password" className="vl-input" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={8} /></div>
                {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</div>}
                <button type="submit" disabled={loading} className="vl-btn-primary w-full disabled:opacity-60">{loading ? t("reset.loading") : t("reset.submit")}</button>
                <Link to="/login" className="block text-center text-[12px] text-[#111318]/50 hover:text-[#111318]">{t("forgot.back")}</Link>
              </form>
            )}
          </div>
        </div>

        <footer className="flex items-center justify-between pb-1 text-[9px] uppercase tracking-[0.2em] text-white/25">
          <span>© 2026 VITALINK AI</span>
          <span className="hidden sm:block">{t("brand.mission")}</span>
        </footer>
      </div>
    </div>
  );
}
