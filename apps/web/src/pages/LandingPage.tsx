import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Shield, Radio, Brain, Network, Eye, ArrowRight, CheckCircle2, MapPin, FileText, Siren, Building2, Lock, Activity } from "lucide-react";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("visible"); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export default function LandingPage() {
  const token = useAuthStore(s => s.token);
  const { t } = useI18n();

  const capabilities = [
    { icon: Radio, title: t("landing.cap.1.t"), desc: t("landing.cap.1.d") },
    { icon: Brain, title: t("landing.cap.2.t"), desc: t("landing.cap.2.d") },
    { icon: Network, title: t("landing.cap.3.t"), desc: t("landing.cap.3.d") },
    { icon: Eye, title: t("landing.cap.4.t"), desc: t("landing.cap.4.d") },
    { icon: Siren, title: t("landing.cap.5.t"), desc: t("landing.cap.5.d") },
    { icon: Lock, title: t("landing.cap.6.t"), desc: t("landing.cap.6.d") },
  ];
  const steps = [
    { n: "01", title: t("landing.proc.1.t"), desc: t("landing.proc.1.d") },
    { n: "02", title: t("landing.proc.2.t"), desc: t("landing.proc.2.d") },
    { n: "03", title: t("landing.proc.3.t"), desc: t("landing.proc.3.d") },
    { n: "04", title: t("landing.proc.4.t"), desc: t("landing.proc.4.d") },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#0b2a4a] text-white flex items-center justify-center shadow-sm"><Shield size={18} /></div>
            <div>
              <div className="font-bold text-[#0b2a4a] tracking-wide leading-tight">{t("brand.name")}</div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-500">{t("brand.tagline")}</div>
            </div>
          </Link>
          <nav className="hidden lg:flex items-center gap-1 text-[13px] font-medium text-slate-600">
            {[["#capabilities",t("landing.nav.cap")],["#process",t("landing.nav.proc")],["#scenarios",t("landing.nav.sc")],["#security",t("landing.nav.sec")]].map(([h,l])=>(
              <a key={h} href={h} className="px-3 py-2 rounded-md hover:bg-slate-100 hover:text-[#0b2a4a] transition-colors">{l}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link to="/report" className="hidden md:inline-flex vl-btn-secondary text-sm">{t("nav.report")}</Link>
            <Link to={token ? "/app" : "/login"} className="vl-btn-primary text-sm">{token ? t("nav.platform") : t("nav.access")} <ArrowRight size={16} className="ml-2" /></Link>
          </div>
        </div>
      </header>

      <section className="relative bg-[#0b2a4a] text-white overflow-hidden">
        <div className="absolute inset-0 hero-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.2em] text-blue-200 mb-5">{t("brand.name")}</p>
              <h1 className="text-4xl lg:text-6xl font-bold leading-[1.08] tracking-tight mb-6">
                {t("landing.hero.title")} <span className="text-blue-200">{t("landing.hero.highlight")}</span>
              </h1>
              <p className="text-lg text-blue-100/85 leading-relaxed max-w-2xl mb-8">{t("landing.hero.desc")}</p>
              <div className="flex flex-wrap gap-3">
                <Link to={token ? "/app" : "/login"} className="inline-flex items-center px-6 py-3 rounded-md bg-white text-[#0b2a4a] font-semibold hover:bg-blue-50 transition">
                  {t("landing.hero.cta")} <ArrowRight size={18} className="ml-2" />
                </Link>
                <Link to="/report" className="inline-flex items-center px-6 py-3 rounded-md border border-white/25 text-white font-medium hover:bg-white/5 transition">
                  {t("nav.report")}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>



      <section id="capabilities" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-3">{t("landing.cap.kicker")}</div>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0b2a4a] mb-4">{t("landing.cap.title")}</h2>
              <p className="text-slate-600 leading-relaxed">{t("landing.cap.desc")}</p>
            </div>
          </Reveal>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {capabilities.map((c, i) => (
              <Reveal key={c.title} delay={i * 40}>
                <div className="h-full border border-slate-200 rounded-lg p-6 bg-white hover:border-slate-300 hover:shadow-sm transition">
                  <div className="w-10 h-10 rounded bg-slate-100 text-[#0b2a4a] flex items-center justify-center mb-4"><c.icon size={20} /></div>
                  <h3 className="font-semibold text-[#0b2a4a] mb-2">{c.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{c.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="process" className="py-20 bg-[#f7f9fc] border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal><div className="max-w-2xl mb-12"><div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-3">{t("landing.proc.kicker")}</div><h2 className="text-3xl md:text-4xl font-bold text-[#0b2a4a]">{t("landing.proc.title")}</h2></div></Reveal>
          <div className="grid md:grid-cols-4 gap-5">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 50}>
                <div className="bg-white border border-slate-200 rounded-lg p-6 h-full">
                  <div className="text-sm font-semibold text-blue-700 mb-3">{s.n}</div>
                  <h3 className="font-semibold text-[#0b2a4a] mb-2">{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="scenarios" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal><div className="max-w-2xl mb-12"><div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-3">{t("landing.sc.kicker")}</div><h2 className="text-3xl md:text-4xl font-bold text-[#0b2a4a]">{t("landing.sc.title")}</h2></div></Reveal>
          <div className="grid lg:grid-cols-3 gap-5">
            {[
              { icon: Siren, title: t("landing.sc.1.t"), desc: t("landing.sc.1.d") },
              { icon: MapPin, title: t("landing.sc.2.t"), desc: t("landing.sc.2.d") },
              { icon: FileText, title: t("landing.sc.3.t"), desc: t("landing.sc.3.d") },
            ].map((c, i) => (
              <Reveal key={c.title} delay={i * 50}>
                <div className="border border-slate-200 rounded-lg p-6 bg-white h-full">
                  <div className="w-10 h-10 rounded bg-slate-100 text-[#0b2a4a] flex items-center justify-center mb-4"><c.icon size={20} /></div>
                  <h3 className="font-semibold text-[#0b2a4a] mb-2">{c.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{c.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="security" className="py-20 bg-[#0b2a4a] text-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-start">
          <Reveal>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-blue-200 font-semibold mb-3">{t("landing.sec.kicker")}</div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("landing.sec.title")}</h2>
              <p className="text-blue-100/85 leading-relaxed mb-6">{t("landing.sec.desc")}</p>
              <div className="space-y-3">
                {[t("landing.sec.1"), t("landing.sec.2"), t("landing.sec.3"), t("landing.sec.4")].map(tx => (
                  <div key={tx} className="flex items-start gap-3 text-sm text-blue-50/90"><CheckCircle2 size={16} className="text-emerald-400 mt-0.5 shrink-0" /> {tx}</div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="grid sm:grid-cols-2 gap-4">
              {[{ icon: Building2, l: t("landing.sec.c1.t"), d: t("landing.sec.c1.d") }, { icon: Activity, l: t("landing.sec.c2.t"), d: t("landing.sec.c2.d") }, { icon: Eye, l: t("landing.sec.c3.t"), d: t("landing.sec.c3.d") }, { icon: Lock, l: t("landing.sec.c4.t"), d: t("landing.sec.c4.d") }].map(c => (
                <div key={c.l} className="p-5 rounded-lg bg-white/[0.04] border border-white/10">
                  <c.icon size={18} className="text-blue-200 mb-3" />
                  <div className="font-medium text-sm mb-1">{c.l}</div>
                  <div className="text-xs text-blue-100/70 leading-relaxed">{c.d}</div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-[#0b2a4a] mb-4">{t("landing.cta.title")}</h2>
          <p className="text-slate-600 mb-8 max-w-2xl mx-auto">{t("landing.cta.desc")}</p>
          <div className="flex gap-3 justify-center flex-wrap">
            <Link to={token ? "/app" : "/login"} className="vl-btn-primary px-6 py-3">{token ? t("nav.platform") : t("nav.access")} <ArrowRight size={18} className="ml-2" /></Link>
            <Link to="/report" className="vl-btn-secondary px-6 py-3">{t("nav.report")}</Link>
          </div>
        </div>
      </section>

            <footer className="bg-[#071427] text-slate-400 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-white/10 flex items-center justify-center text-white"><Shield size={16} /></div>
            <div>
              <div className="text-white font-semibold">{t("brand.name")}</div>
              <div className="text-xs text-slate-500">{t("landing.footer.rights")}</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <a href="#capabilities" className="hover:text-white">{t("landing.nav.cap")}</a>
            <a href="#security" className="hover:text-white">{t("landing.nav.sec")}</a>
            <Link to="/report" className="hover:text-white">{t("nav.report")}</Link>
            <Link to="/login" className="hover:text-white">{t("nav.access")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
