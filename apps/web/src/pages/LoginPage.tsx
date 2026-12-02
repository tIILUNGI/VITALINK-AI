import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Shield, ArrowLeft } from "lucide-react";
import { post } from "../services/api";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";

export default function LoginPage() {
  const [email, setEmail] = useState("operator@vitalink.ai");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();
  const { t } = useI18n();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await post<{ token: string; user: any }>("/auth/login", { email, password });
      setAuth(res.token, res.user);
      navigate("/app");
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-[#f3f6fb] flex items-center justify-center p-6">
      <div className="absolute top-4 right-4"><LanguageToggle /></div>
      <div className="w-full max-w-5xl grid md:grid-cols-2 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="p-10 bg-[#0b2a4a] text-white flex flex-col justify-between">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-blue-200 hover:text-white text-sm mb-8"><ArrowLeft size={14}/> {t("nav.back")}</Link>
            <div className="w-12 h-12 rounded bg-white/10 flex items-center justify-center mb-6"><Shield size={24} className="text-blue-200" /></div>
            <div className="text-xs uppercase tracking-[0.2em] text-blue-200 mb-4">{t("login.secure")}</div>
            <h1 className="text-3xl font-bold leading-tight mb-4">{t("login.title")}</h1>
            <p className="text-blue-100/90 text-sm leading-relaxed max-w-md">{t("login.desc")}</p>
          </div>
          <div className="mt-10 space-y-3 text-sm text-blue-100/80">
            <div className="flex gap-2"><span className="text-blue-300">■</span> {t("login.f1")}</div>
            <div className="flex gap-2"><span className="text-blue-300">■</span> {t("login.f2")}</div>
            <div className="flex gap-2"><span className="text-blue-300">■</span> {t("login.f3")}</div>
          </div>
        </div>
        <form onSubmit={submit} className="p-10">
          <h2 className="text-xl font-semibold text-slate-900 mb-1">{t("login.signin")}</h2>
          <p className="text-sm text-slate-500 mb-6">{t("login.signin.desc")}</p>
          <label className="vl-label">{t("login.email")}</label>
          <input className="vl-input mb-4" value={email} onChange={e => setEmail(e.target.value)} />
          <label className="vl-label">{t("login.password")}</label>
          <input type="password" className="vl-input mb-4" value={password} onChange={e => setPassword(e.target.value)} />
          {error && <div className="text-red-600 text-sm mb-4 bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div>}
          <button disabled={loading} className="vl-btn-primary w-full">{loading ? t("login.loading") : t("login.submit")}</button>
          <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-600">
            <div className="font-medium text-slate-700 mb-1">{t("login.demo")}</div>
            <div>admin@vitalink.ai / demo1234</div>
            <div>operator@vitalink.ai / demo1234</div>
            <div>institution@vitalink.ai / demo1234</div>
          </div>
        </form>
      </div>
    </div>
  );
}
