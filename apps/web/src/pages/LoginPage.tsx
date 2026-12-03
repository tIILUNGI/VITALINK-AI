import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { post } from "../services/api";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import BrandLogo from "../components/BrandLogo";

export default function LoginPage() {
  const [email, setEmail] = useState("operator@vitalink.ai");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();
  const { t } = useI18n();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setInfo("");
    try {
      const res = await post<{ token: string; user: any }>("/auth/login", { email, password });
      setAuth(res.token, res.user);
      navigate("/app");
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  function autofillDemo() {
    setEmail("operator@vitalink.ai");
    setPassword("demo1234");
    setError("");
    setInfo("");
  }

  const words = t("login.title").split(" ");
  const last = words.pop();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070d] text-white">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -right-40 -top-52 h-[620px] w-[620px] rounded-full bg-[#1d6bff]/20 blur-[140px]" />
        <div className="absolute -left-52 bottom-0 h-[520px] w-[520px] rounded-full bg-[#0a2e73]/30 blur-[140px]" />
        <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-60">
          <defs>
            <linearGradient id="loginRibbon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2e7cff" stopOpacity="0" />
              <stop offset="45%" stopColor="#2e7cff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0a2e73" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M-120,820 C240,560 470,880 760,640 C1050,400 1250,650 1560,320" fill="none" stroke="url(#loginRibbon)" strokeWidth="80" opacity=".3" style={{ filter: "blur(36px)" }} />
          <path d="M-120,810 C240,550 470,870 760,630 C1050,390 1250,640 1560,310" fill="none" stroke="url(#loginRibbon)" strokeWidth="1.4" opacity=".6" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <Link to="/" aria-label="VITALINK AI"><BrandLogo dark /></Link>
          <div className="flex items-center gap-3">
            <LanguageToggle dark />
            <Link to="/" className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-[12px] text-white/70 transition hover:bg-white/[0.1] hover:text-white">
              <ArrowLeft size={13} /> {t("nav.back")}
            </Link>
          </div>
        </header>

        <div className="flex flex-1 items-center py-10">
          <div className="grid w-full overflow-hidden rounded-[28px] border border-white/10 shadow-[0_60px_140px_-60px_rgba(0,0,0,0.9)] md:grid-cols-2">
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[#070a12] p-9 md:flex lg:p-10">
              <div className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-[#1d6bff]/25 blur-[90px]" />
              <div className="relative">
                <div className="vl-kicker vl-kicker-dark">{t("login.secure")}</div>
                <h1 className="mt-6 text-[34px] font-semibold leading-[1.04] tracking-[-0.045em] lg:text-[38px]">
                  {words.join(" ")} <span className="vl-serif text-[#5ea2ff]">{last}</span>
                </h1>
                <p className="mt-5 max-w-[340px] text-[13px] leading-relaxed text-white/45">{t("login.desc")}</p>
              </div>

              <div className="relative mt-10 space-y-3.5">
                {[t("login.f1"), t("login.f2"), t("login.f3")].map(f => (
                  <div key={f} className="flex items-center gap-3 text-[12px] text-white/60">
                    <CheckCircle2 size={15} className="shrink-0 text-[#5ea2ff]" /> {f}
                  </div>
                ))}
              </div>

              <div className="relative mt-10 flex items-center gap-2 text-[9px] uppercase tracking-[0.24em] text-white/25">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                {t("brand.tagline")}
              </div>
            </div>

            <div className="bg-[#f4f2ec] p-7 text-[#111318] sm:p-10">
              <div className="vl-kicker md:hidden">{t("login.secure")}</div>
              <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.035em] md:mt-0">{t("login.signin")}</h2>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#111318]/50">{t("login.signin.desc")}</p>

              <form onSubmit={submit} className="mt-7 space-y-4">
                <div><label className="vl-label">{t("login.email")}</label><input type="email" autoComplete="email" className="vl-input" value={email} onChange={e => setEmail(e.target.value)} /></div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="vl-label !mb-0">{t("login.password")}</label>
                    <button type="button" onClick={() => { setInfo(t("login.contactAdmin")); setError(""); }} className="text-[11px] text-[#1d6bff] hover:underline">{t("login.forgot")}</button>
                  </div>
                  <input type="password" autoComplete="current-password" className="vl-input" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {error && <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</div>}
                {info && <div className="rounded-xl border border-[#1d6bff]/20 bg-[#1d6bff]/[0.06] px-3 py-2 text-[12px] text-[#111318]/70">{info}</div>}
                <button disabled={loading} className="vl-btn-primary w-full">{loading ? t("login.loading") : t("login.submit")}</button>
              </form>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="button" onClick={() => { setInfo(t("login.contactAdmin")); setError(""); }} className="text-[12px] text-[#111318]/50 hover:text-[#111318] transition text-left">{t("login.create")}</button>
                <button type="button" onClick={autofillDemo} className="inline-flex items-center gap-2 self-start rounded-full border border-[#111318]/12 bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#111318]/55 hover:text-[#111318] hover:border-[#111318]/25 transition">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1d6bff]"></span>
                  {t("login.autofill")}
                </button>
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
