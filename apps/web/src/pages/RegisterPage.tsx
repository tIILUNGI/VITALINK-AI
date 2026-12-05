import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { post } from "../services/api";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import BrandLogo from "../components/BrandLogo";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();
  const { t } = useI18n();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await post<{ token: string; user: any }>("/auth/register", { name, email, password, confirmPassword: confirm });
      setAuth(res.token, res.user);
      navigate("/app");
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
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
              <ArrowLeft size={13} /> {t("forgot.back")}
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center py-10">
          <div className="grid w-full overflow-hidden rounded-[28px] border border-white/10 shadow-[0_60px_140px_-60px_rgba(0,0,0,0.9)] md:grid-cols-2">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[#070a12] p-9 md:flex lg:p-10">
              <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[#1d6bff]/25 blur-[90px]" />
              <div className="relative">
                <div className="vl-kicker vl-kicker-dark">{t("register.kicker")}</div>
                <h1 className="mt-6 text-[34px] font-semibold leading-[1.04] tracking-[-0.045em] lg:text-[38px]">
                  {t("register.title").split(" ").slice(0,-1).join(" ")} <span className="vl-serif text-[#5ea2ff]">{t("register.title").split(" ").slice(-1)}</span>
                </h1>
                <p className="mt-5 max-w-[340px] text-[13px] leading-relaxed text-white/45">{t("register.desc")}</p>
              </div>
              <div className="relative mt-10 space-y-3.5">
                {[t("login.f1"), t("login.f2"), t("login.f3")].map(f => (
                  <div key={f} className="flex items-center gap-3 text-[12px] text-white/60">
                    <CheckCircle2 size={15} className="shrink-0 text-[#5ea2ff]" /> {f}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#f4f2ec] p-7 text-[#111318] sm:p-10">
              <div className="vl-kicker md:hidden">{t("register.kicker")}</div>
              <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.035em] md:mt-0">{t("register.title")}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#111318]/50">{t("register.desc")}</p>

              <form onSubmit={submit} className="mt-7 space-y-4">
                <div><label htmlFor="register-name" className="vl-label">{t("register.name")}</label><input id="register-name" name="name" autoComplete="name" className="vl-input" value={name} onChange={e => setName(e.target.value)} required minLength={2} /></div>
                <div><label htmlFor="register-email" className="vl-label">{t("register.email")}</label><input id="register-email" name="email" type="email" autoComplete="email" className="vl-input" value={email} onChange={e => setEmail(e.target.value)} required /></div>
                <div><label htmlFor="register-password" className="vl-label">{t("register.password")}</label><input id="register-password" name="password" type="password" autoComplete="new-password" className="vl-input" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} aria-describedby="register-password-hint" /><span id="register-password-hint" className="mt-1 block text-[10px] text-[#111318]/50">{t("register.passwordHint")}</span></div>
                <div><label htmlFor="register-confirm" className="vl-label">{t("register.confirm")}</label><input id="register-confirm" name="confirmPassword" type="password" autoComplete="new-password" className="vl-input" value={confirm} onChange={e => setConfirm(e.target.value)} required minLength={8} /></div>
                {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</div>}
                <button type="submit" disabled={loading} className="vl-btn-primary w-full disabled:opacity-60">{loading ? t("register.loading") : t("register.submit")}</button>
              </form>

              <div className="mt-6 text-[12px] text-[#111318]/50">
                {t("register.hasAccount")} <Link to="/login" className="text-[#1d6bff] hover:underline">{t("register.signin")}</Link>
              </div>
            </div>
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
