import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Brain, CheckCircle2, ChevronLeft, ChevronRight, Github, Layers, Linkedin, Mail, MapPin, Menu, Network, Quote, Shield, Star, Twitter, Users, X, Zap } from "lucide-react";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import { COPY, NAV_HREFS, RES_HREFS } from "../components/landing/copy";
import { AboutVisual, CTAButton, Cube, Kicker, Logo, MiniNetwork, PhoneA, PhoneB, Reveal, Ribbons, ScenarioMini, Wave } from "../components/landing/visuals";

export default function LandingPage() {
  const token = useAuthStore(s => s.token);
  const { lang } = useI18n();
  const c = COPY[lang];
  const staticDemo = typeof window !== "undefined" && (/(\.|^)vercel\.app$/i.test(window.location.hostname) || import.meta.env.VITE_DEMO_MODE === "true");
  const disclosure = lang === "pt"
    ? "Demonstração: indicadores, ocorrências e feedback são ilustrativos. A operação real requer API, dados institucionais autorizados e validação do modelo."
    : "Demonstration: indicators, incidents and feedback are illustrative. Real operation requires the API, authorized institutional data and model validation.";
  const [menu, setMenu] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const scrollScenarios = (dir: number) => scroller.current?.scrollBy({ left: dir * 300, behavior: "smooth" });

  return (
    <div className="min-h-screen bg-[#05070d] font-sans text-white antialiased">
      {/* HERO */}
      <section id="platform" className="relative min-h-[100svh] overflow-hidden bg-[#05070d]">
        <Ribbons id="hero" />
        <header className="absolute inset-x-0 top-0 z-50">
          <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-6">
            <Link to="/"><Logo dark /></Link>
            <nav className="hidden items-center gap-8 text-[13px] text-white/60 lg:flex">
              {c.nav.map(n => (
                <a key={n.href} href={n.href} className="transition hover:text-white">{n.label}</a>
              ))}
            </nav>
            <div className="flex items-center gap-2.5 sm:gap-3">
              <LanguageToggle dark />
              <Link to={token ? "/app" : "/login"} className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[12px] font-medium text-white transition hover:bg-white/[0.12] sm:inline-flex">
                {c.headerCta} <ArrowUpRight size={13} />
              </Link>
              <button onClick={() => setMenu(v => !v)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 lg:hidden" aria-label="Menu">
                {menu ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </div>
          {menu && (
            <div className="border-t border-white/10 bg-[#05070d]/95 px-6 py-5 backdrop-blur lg:hidden">
              <div className="flex flex-col gap-1">
                {c.nav.map(n => (
                  <a key={n.href} href={n.href} onClick={() => setMenu(false)} className="rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/5 hover:text-white">{n.label}</a>
                ))}
                <Link to={token ? "/app" : "/login"} className="mt-2 rounded-full bg-white px-4 py-2.5 text-center text-sm font-medium text-[#0b1220]">{c.headerCta}</Link>
              </div>
            </div>
          )}
        </header>

        <div className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-6 pb-44 pt-32 sm:pt-40 lg:grid-cols-[1.02fr_1fr] lg:pb-52 lg:pt-44">
          <Reveal>
            <div>
              <Kicker>{c.hero.kicker}</Kicker>
              <h1 className="mt-5 text-[clamp(2.55rem,6.3vw,5.35rem)] font-semibold leading-[0.98] tracking-[-0.045em]">
                {c.hero.t1}{" "}
                <span className="font-serif font-normal italic text-[#5ea2ff]">{c.hero.accent}</span>{" "}
                {c.hero.t2}
              </h1>
              <p className="mt-6 max-w-[520px] text-[14px] leading-relaxed text-white/50 sm:text-[15px]">{c.hero.desc}</p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <CTAButton to={token ? "/app" : "/login"}>{c.hero.cta}</CTAButton>
                <Link to="/report" className="text-[12px] text-white/45 underline-offset-4 transition hover:text-white hover:underline">{c.hero.report}</Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative h-[430px] w-full sm:h-[520px] lg:h-[590px]">
              <div className="absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1d6bff]/20 blur-[110px]" />
              <PhoneA c={c} />
              <PhoneB c={c} />
               <div className="absolute -left-2 bottom-1 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-[#0a0f18]/90 px-3 py-1.5 text-[10px] text-white/70 backdrop-blur sm:bottom-3 sm:left-2">
                 <span className={`h-1.5 w-1.5 rounded-full ${staticDemo ? "bg-amber-300" : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"}`} /> {staticDemo ? (lang === "pt" ? "Demonstração · dados ilustrativos" : "Demo · illustrative data") : c.hero.live}
              </div>
               <div className="absolute right-0 top-1 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-[#0a0f18]/90 px-3 py-1.5 text-[10px] text-white/70 backdrop-blur sm:top-3">
                 <span className="h-1.5 w-1.5 rounded-full bg-[#5ea2ff]" /> {c.hero.approval}
               </div>
            </div>
          </Reveal>
        </div>
        <Wave fill="#f4f2ec" />
      </section>

      {/* ABOUT */}
      <section id="about" className="relative overflow-hidden bg-[#f4f2ec] pb-32 pt-20 text-[#111318] md:pt-24">
        <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-6 lg:grid-cols-2 lg:gap-20">
          <Reveal><AboutVisual c={c} /></Reveal>
          <Reveal delay={80}>
            <div>
              <Kicker tone="light">{c.about.kicker}</Kicker>
              <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                {c.about.t1}{" "}
                <span className="font-serif font-normal italic text-[#1d6bff]">{c.about.accent}</span>{" "}
                {c.about.t2}
              </h2>
              <p className="mt-6 max-w-[480px] text-[14px] leading-relaxed text-[#111318]/55">{c.about.desc}</p>
               <div className="mt-10 grid grid-cols-3 gap-5 border-t border-[#111318]/10 pt-8">
                 {c.about.stats.map(s => (
                  <div key={s.l}>
                    <div className="text-[clamp(1.7rem,3vw,2.4rem)] font-semibold tracking-[-0.04em]">{s.v}</div>
                    <div className="mt-1 text-[11px] leading-snug text-[#111318]/45">{s.l}</div>
                  </div>
                 ))}
               </div>
               <p className="mt-5 max-w-[480px] text-[10px] leading-relaxed text-[#111318]/45">{disclosure}</p>
            </div>
          </Reveal>
        </div>
        <Wave fill="#05070d" />
      </section>

      {/* CAPABILITIES */}
      <section id="capabilities" className="relative overflow-hidden bg-[#05070d] pb-32 pt-24">
        <Ribbons id="cap" soft />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          <Reveal>
            <div>
              <Kicker>{c.cap.kicker}</Kicker>
              <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                {c.cap.t1} <span className="font-serif font-normal italic text-[#5ea2ff]">{c.cap.accent}</span>
              </h2>
               <p className="mt-5 max-w-[380px] text-[13px] leading-relaxed text-white/45">{c.cap.desc}</p>
               <p className="mt-4 max-w-[380px] rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2 text-[10px] leading-relaxed text-amber-100/65">{lang === "pt" ? "Os percentuais desta secção são metas/indicadores de demonstração, não resultados de produção." : "Percentages in this section are demonstration targets/indicators, not production results."}</p>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {/* card 1 */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#8fc0ff]"><Layers size={15} /></div>
                <div className="mt-4 text-[13px] font-medium text-white">{c.cap.cards[0].title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-white/40">{c.cap.cards[0].desc}</div>
                <div className="mt-4 text-[8px] uppercase tracking-[0.16em] text-white/25">{c.cap.cards[0].tags}</div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#2e7cff]" style={{ width: `${c.cap.cards[0].value}%` }} /></div>
                  <span className="text-[9px] text-white/30">{c.cap.cards[0].value}%</span>
                </div>
              </div>

              {/* big card */}
              <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-2xl border border-[#2e7cff]/30 bg-gradient-to-b from-[#0e2c66] via-[#0a1730] to-[#080c15] p-5 md:row-span-2 md:min-h-[400px]">
                <div className="absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#2e7cff]/30 blur-3xl" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] uppercase tracking-[0.22em] text-blue-200/60">{c.cap.big.eyebrow}</span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5ea2ff] shadow-[0_0_12px_#5ea2ff]" />
                  </div>
                  <div className="mx-auto mt-8 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-[#8fc0ff]"><Network size={28} /></div>
                  <div className="mt-5 text-center">
                    <div className="text-lg font-semibold text-white">{c.cap.big.title}</div>
                    <div className="mt-0.5 text-[9px] uppercase tracking-[0.24em] text-white/40">{c.cap.big.sub}</div>
                  </div>
                  <p className="mx-auto mt-3 max-w-[220px] text-center text-[11px] leading-relaxed text-white/40">{c.cap.big.desc}</p>
                </div>
                <div className="relative mt-6">
                  <MiniNetwork />
                  <div className="mt-2 flex items-center justify-between text-[8px] uppercase tracking-[0.16em] text-white/30"><span>LIVE GRAPH</span><span>SYNCED</span></div>
                </div>
              </div>

              {/* card 2 */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#8fc0ff]"><Brain size={15} /></div>
                <div className="mt-4 text-[13px] font-medium text-white">{c.cap.cards[1].title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-white/40">{c.cap.cards[1].desc}</div>
                <div className="mt-4 text-[8px] uppercase tracking-[0.16em] text-white/25">{c.cap.cards[1].tags}</div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#2e7cff]" style={{ width: `${c.cap.cards[1].value}%` }} /></div>
                  <span className="text-[9px] text-white/30">{c.cap.cards[1].value}%</span>
                </div>
              </div>

              {/* card 3 */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#8fc0ff]"><CheckCircle2 size={15} /></div>
                <div className="mt-4 text-[13px] font-medium text-white">{c.cap.cards[2].title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-white/40">{c.cap.cards[2].desc}</div>
                <div className="mt-4 text-[8px] uppercase tracking-[0.16em] text-white/25">{c.cap.cards[2].tags}</div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#2e7cff]" style={{ width: `${c.cap.cards[2].value}%` }} /></div>
                  <span className="text-[9px] text-white/30">{c.cap.cards[2].value}%</span>
                </div>
              </div>

              {/* card 4 */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05]">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#8fc0ff]"><Zap size={15} /></div>
                <div className="mt-4 text-[13px] font-medium text-white">{c.cap.cards[3].title}</div>
                <div className="mt-1 text-[11px] leading-relaxed text-white/40">{c.cap.cards[3].desc}</div>
                <div className="mt-4 text-[8px] uppercase tracking-[0.16em] text-white/25">{c.cap.cards[3].tags}</div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#2e7cff]" style={{ width: `${c.cap.cards[3].value}%` }} /></div>
                  <span className="text-[9px] text-white/30">{c.cap.cards[3].value}%</span>
                </div>
              </div>

              {/* card 5 */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-white/20 hover:bg-white/[0.05] md:col-span-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#8fc0ff]"><MapPin size={15} /></div>
                    <div className="mt-4 text-[13px] font-medium text-white">{c.cap.cards[4].title}</div>
                    <div className="mt-1 max-w-[420px] text-[11px] leading-relaxed text-white/40">{c.cap.cards[4].desc}</div>
                  </div>
                  <span className="hidden text-[8px] uppercase tracking-[0.16em] text-white/25 sm:block">{c.cap.cards[4].tags}</span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#2e7cff]" style={{ width: `${c.cap.cards[4].value}%` }} /></div>
                  <span className="text-[9px] text-white/30">{c.cap.cards[4].value}%</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SCENARIOS */}
      <section id="scenarios" className="relative overflow-hidden bg-[#05070d] pb-32 pt-10">
        <Ribbons id="sc" soft />
        <div className="relative mx-auto max-w-[1240px] px-6">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <Reveal>
              <div className="max-w-[470px]">
                <Kicker>{c.sc.kicker}</Kicker>
                <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                  {c.sc.t1} <span className="font-serif font-normal italic text-[#5ea2ff]">{c.sc.accent}</span>
                </h2>
                <p className="mt-5 max-w-[430px] text-[13px] leading-relaxed text-white/45">{c.sc.desc}</p>
                <CTAButton to="/report" className="mt-6">{c.sc.cta}</CTAButton>
              </div>
            </Reveal>
            <Reveal delay={60}>
              <div className="flex items-center gap-2">
                <button onClick={() => scrollScenarios(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/60 transition hover:bg-white hover:text-[#0b1220]" aria-label="Previous"><ChevronLeft size={16} /></button>
                <button onClick={() => scrollScenarios(1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/60 transition hover:bg-white hover:text-[#0b1220]" aria-label="Next"><ChevronRight size={16} /></button>
              </div>
            </Reveal>
          </div>

          <div ref={scroller} className="no-scrollbar mt-11 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3">
            {c.sc.cards.map(s => (
              <Link key={s.title} to="/report" className="group w-[252px] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:w-[276px]">
                <ScenarioMini kind={s.kind} />
                <div className="px-1.5 pb-1.5 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-medium text-white">{s.title}</h3>
                    <ArrowUpRight size={15} className="shrink-0 text-white/30 transition group-hover:text-[#5ea2ff]" />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-white/45">{s.desc}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.tags.map(tag => <span key={tag} className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-white/45">{tag}</span>)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <Wave fill="#f4f2ec" />
      </section>

      {/* PROCESS */}
      <section id="process" className="relative bg-[#f4f2ec] pb-32 pt-10 text-[#111318]">
        <div className="mx-auto max-w-[1240px] px-6">
          <Reveal>
            <div className="max-w-[520px]">
              <Kicker tone="light">{c.proc.kicker}</Kicker>
              <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                {c.proc.t1} <span className="font-serif font-normal italic text-[#1d6bff]">{c.proc.accent}</span>
              </h2>
            </div>
          </Reveal>
          <div className="relative mt-14">
            <div className="absolute left-0 right-0 top-5 hidden h-px bg-[#111318]/12 md:block" />
            <div className="grid gap-10 md:grid-cols-4">
              {c.proc.steps.map((s, i) => (
                <Reveal key={s.n} delay={i * 60}>
                  <div className="relative">
                    <div className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-[11px] font-semibold ${
                      i === c.proc.steps.length - 1
                        ? "bg-[#1d6bff] text-white shadow-[0_0_0_8px_rgba(29,107,255,0.12)]"
                        : "border border-[#111318]/20 bg-[#f4f2ec] text-[#111318]"
                    }`}>{s.n}</div>
                    <h3 className="mt-6 text-[17px] font-medium">{s.title}</h3>
                    <p className="mt-2 max-w-[240px] text-[12px] leading-relaxed text-[#111318]/50">{s.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
        <Wave fill="#05070d" />
      </section>

      {/* TESTIMONIALS */}
      <section id="impact" className="relative overflow-hidden bg-[#05070d] pb-32 pt-24">
        <Ribbons id="test" soft />
        <div className="relative mx-auto grid max-w-[1240px] items-center gap-10 px-6 lg:grid-cols-[0.72fr_1.28fr]">
          <Reveal>
            <div>
              <Kicker>{c.test.kicker}</Kicker>
              <h2 className="mt-5 text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.04em]">
                {c.test.t1} <span className="font-serif font-normal italic text-[#5ea2ff]">{c.test.accent}</span> {c.test.t2}
              </h2>
              <div className="mt-4 text-[10px] uppercase tracking-[0.18em] text-white/25">{c.test.note}</div>
            </div>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {c.test.items.map((t, i) => (
              <Reveal key={t.role} delay={i * 70}>
                <figure className={`flex h-full flex-col justify-between rounded-2xl border p-5 ${
                  i === 1
                    ? "border-[#2e7cff]/40 bg-gradient-to-b from-[#0d1b34] to-[#080c15] shadow-[0_0_70px_-24px_rgba(46,124,255,0.55)] md:-translate-y-3"
                    : "border-white/10 bg-white/[0.03]"
                }`}>
                  <div>
                    <Quote size={18} className="text-[#5ea2ff]/70" />
                    <blockquote className="mt-4 text-[12px] leading-relaxed text-white/70">“{t.quote}”</blockquote>
                  </div>
                  <figcaption className="mt-6 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-2.5">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-semibold ${
                        i === 0 ? "bg-blue-500/20 text-blue-200" : i === 1 ? "bg-emerald-500/20 text-emerald-200" : "bg-amber-500/20 text-amber-200"
                      }`}>{t.role.split(" ").map(w => w[0]).join("").slice(0, 2)}</div>
                      <div>
                        <div className="text-[10px] font-medium text-white">{t.role}</div>
                        <div className="text-[9px] text-white/35">{t.org}</div>
                      </div>
                    </div>
                    <div className="mt-3 flex gap-0.5">
                      {[...Array(5)].map((_, j) => <Star key={j} size={9} className="fill-[#f5b544] text-[#f5b544]" />)}
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
        <Wave fill="#f4f2ec" />
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#f4f2ec] pb-28 pt-20 text-[#111318]">
        <div className="mx-auto grid max-w-[1240px] items-center gap-10 px-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <div>
              <Kicker tone="light">{c.cta.kicker}</Kicker>
              <h2 className="mt-5 text-[clamp(2.2rem,4.6vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
                {c.cta.t1} <span className="font-serif font-normal italic text-[#1d6bff]">{c.cta.accent}</span> {c.cta.t2}
              </h2>
              <p className="mt-5 max-w-[430px] text-[13px] leading-relaxed text-[#111318]/50">{c.cta.desc}</p>
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <CTAButton to="/login" tone="light">{c.cta.button}</CTAButton>
                <Link to="/report" className="text-[12px] text-[#111318]/50 underline-offset-4 transition hover:text-[#111318] hover:underline">{c.cta.report}</Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={80}><Cube /></Reveal>
        </div>
        <Wave fill="#05070d" />
      </section>

      {/* FOOTER */}
      <footer className="bg-[#05070d] pb-8 pt-16">
        <div className="mx-auto max-w-[1240px] px-6">
          <div className="grid gap-10 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
            <div>
              <Logo dark />
              <p className="mt-4 max-w-[260px] text-[11px] leading-relaxed text-white/40">{c.footer.tagline}</p>
              <div className="mt-5 text-[11px] text-white/55">{c.footer.build}</div>
              <a href="mailto:hello@vitalink.ai" className="mt-1 inline-block text-[13px] text-white transition hover:text-[#5ea2ff]">hello@vitalink.ai</a>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/30">{c.footer.nav}</div>
              <div className="mt-4 space-y-2.5">
                {c.nav.map((n, i) => <a key={n.href} href={NAV_HREFS[i]} className="block text-[12px] text-white/55 transition hover:text-white">{n.label}</a>)}
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/30">{c.footer.resources}</div>
              <div className="mt-4 space-y-2.5">
                {c.footer.res.map((label, i) => (
                  i === 0
                    ? <Link key={label} to="/report" className="block text-[12px] text-white/55 transition hover:text-white">{label}</Link>
                    : <a key={label} href={RES_HREFS[i]} target={RES_HREFS[i].startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="block text-[12px] text-white/55 transition hover:text-white">{label}</a>
                ))}
              </div>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-[0.22em] text-white/30">{c.footer.contact}</div>
              <div className="mt-4 space-y-2.5 text-[12px] text-white/55">
                {c.footer.contactItems.map(item => <div key={item}>{item}</div>)}
              </div>
              <div className="mt-5"><LanguageToggle dark /></div>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-4 pt-6 text-[10px] text-white/30 sm:flex-row sm:items-center">
            <div>{c.footer.rights}</div>
            <div className="flex items-center gap-4">
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="transition hover:text-white"><Linkedin size={14} /></a>
              <a href="https://github.com/tIILUNGI/VITALINK-AI" target="_blank" rel="noreferrer" aria-label="GitHub" className="transition hover:text-white"><Github size={14} /></a>
              <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="transition hover:text-white"><Twitter size={14} /></a>
              <a href="mailto:hello@vitalink.ai" aria-label="Email" className="transition hover:text-white"><Mail size={14} /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
