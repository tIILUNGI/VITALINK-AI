import { useEffect, useId, useRef } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowUpRight, Brain, CheckCircle2, Layers, MapPin, Network, Shield, Star, Users, Zap } from "lucide-react";
import type { Copy } from "./copy";
import type { ReactNode } from "react";

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add("visible"); io.disconnect(); }
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

export function Logo({ dark = false }: { dark?: boolean }) {
  const raw = useId();
  const gid = `logo-${raw.replace(/:/g, "")}`;
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#8fc0ff" /><stop offset="1" stopColor="#1d6bff" />
          </linearGradient>
        </defs>
        <path d="M8 7 L20 29 L32 7" fill="none" stroke={`url(#${gid})`} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M14 24 L20 33 L26 24" fill="none" stroke={dark ? "#ffffff" : "#0b1220"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".9" />
      </svg>
      <span className="leading-none">
        <span className={`block text-[15px] font-semibold tracking-[-0.01em] ${dark ? "text-white" : "text-[#0b1220]"}`}>
          VITALINK <span className="text-[#2e7cff]">AI</span>
        </span>
        <span className={`mt-1 block text-[7px] uppercase tracking-[0.24em] ${dark ? "text-white/40" : "text-[#111318]/45"}`}>
          Intelligence &amp; Response
        </span>
      </span>
    </span>
  );
}

export function Kicker({ children, tone = "dark" }: { children: ReactNode; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <div className={`flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] ${light ? "text-[#111318]/45" : "text-white/45"}`}>
      <span className={`h-px w-6 ${light ? "bg-[#1d6bff]" : "bg-[#2e7cff]"}`} />
      {children}
    </div>
  );
}

export function CTAButton({ to, children, tone = "dark", className = "" }: { to: string; children: ReactNode; tone?: "dark" | "light"; className?: string }) {
  const dark = tone === "dark";
  return (
    <Link
      to={to}
      className={`group inline-flex items-center gap-3 rounded-full px-5 py-2.5 text-[13px] font-medium transition ${
        dark ? "border border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]" : "bg-[#0b1220] text-white hover:bg-[#1a2230]"
      } ${className}`}
    >
      {children}
      <span className={`flex h-7 w-7 items-center justify-center rounded-full transition group-hover:translate-x-0.5 ${dark ? "bg-white text-[#0b1220]" : "bg-white/15 text-white"}`}>
        <ArrowUpRight size={14} />
      </span>
    </Link>
  );
}

export function Wave({ fill }: { fill: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 leading-[0]">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[64px] w-full md:h-[104px]" aria-hidden="true">
        <path fill={fill} d="M0,120 L1440,120 L1440,52 C1272,96 1092,18 912,42 C732,66 552,110 372,84 C192,58 78,20 0,56 Z" />
      </svg>
    </div>
  );
}

export function Ribbons({ id, soft = false }: { id: string; soft?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -right-32 -top-40 h-[620px] w-[620px] rounded-full bg-[#1d6bff]/20 blur-[130px]" />
      <div className="absolute bottom-0 left-1/4 h-[420px] w-[520px] rounded-full bg-[#0a3aa8]/20 blur-[120px]" />
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`rib-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2e7cff" stopOpacity="0" />
            <stop offset="45%" stopColor="#2e7cff" stopOpacity={soft ? "0.26" : "0.48"} />
            <stop offset="100%" stopColor="#0a2e73" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M-120,780 C240,520 470,880 760,640 C1050,400 1250,650 1560,320" fill="none" stroke={`url(#rib-${id})`} strokeWidth="86" opacity=".35" style={{ filter: "blur(34px)" }} />
        <path d="M-120,770 C240,510 470,870 760,630 C1050,390 1250,640 1560,310" fill="none" stroke={`url(#rib-${id})`} strokeWidth="1.5" opacity=".65" />
        <path d="M-120,560 C300,760 430,380 760,500 C1090,620 1260,300 1560,430" fill="none" stroke={`url(#rib-${id})`} strokeWidth="58" opacity=".16" style={{ filter: "blur(30px)" }} />
      </svg>
    </div>
  );
}

export function Sparkline() {
  return (
    <svg viewBox="0 0 120 34" className="mt-2 h-7 w-full" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#8fc0ff" stopOpacity=".35" /><stop offset="1" stopColor="#8fc0ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 26 L12 22 L24 24 L36 15 L48 18 L60 10 L72 13 L84 7 L96 11 L108 4 L120 7 L120 34 L0 34 Z" fill="url(#sparkFill)" />
      <path d="M0 26 L12 22 L24 24 L36 15 L48 18 L60 10 L72 13 L84 7 L96 11 L108 4 L120 7" stroke="#8fc0ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PhoneRow({ tone, label, time }: { tone: string; label: string; time: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${tone}`} />
      <span className="flex-1 truncate text-[7px] text-white/70 sm:text-[8px]">{label}</span>
      <span className="text-[6px] text-white/25 sm:text-[7px]">{time}</span>
    </div>
  );
}

function IncidentRow({ label, tone, sev }: { label: string; tone: string; sev: string }) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.03] px-2 py-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[7px] text-white/75 sm:text-[8px]">{label}</span>
        <span className={`text-[6px] font-semibold sm:text-[7px] ${tone}`}>{sev}</span>
      </div>
      <div className="mt-1 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
        <div className={`h-full rounded-full ${tone.replace("text-", "bg-")}`} style={{ width: sev === "P1" ? "86%" : sev === "P2" ? "58%" : "34%" }} />
      </div>
    </div>
  );
}

export function PhoneA({ c }: { c: Copy }) {
  return (
    <div className="absolute left-0 top-3 w-[172px] -rotate-[7deg] rounded-[2.2rem] border border-white/15 bg-[#070a10] p-1.5 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)] sm:left-2 sm:top-6 sm:w-[212px] sm:rounded-[2.6rem] lg:top-8 lg:w-[238px]">
      <div className="relative h-[368px] w-full overflow-hidden rounded-[1.9rem] bg-[#0a0f18] sm:h-[440px] sm:rounded-[2.3rem] lg:h-[478px]">
        <div className="absolute left-1/2 top-2 z-10 h-3 w-12 -translate-x-1/2 rounded-full bg-black/80" />
        <div className="px-3 pt-6 sm:px-3.5 sm:pt-7">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[6px] uppercase tracking-[0.22em] text-white/35 sm:text-[7px]">{c.phone.overview}</div>
              <div className="mt-0.5 text-[10px] font-medium text-white sm:text-[11px]">{c.phone.greeting}</div>
            </div>
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#2e7cff] to-[#0a2e73] text-[7px] font-semibold text-white sm:h-7 sm:w-7">VC</div>
          </div>
          <div className="mt-3 rounded-xl border border-white/10 bg-gradient-to-br from-[#123a8a] to-[#0a1330] p-2.5 sm:p-3">
            <div className="text-[6px] uppercase tracking-[0.18em] text-blue-100/50 sm:text-[7px]">{c.phone.active}</div>
            <div className="mt-1 flex items-end justify-between">
              <div className="text-[24px] font-semibold leading-none text-white sm:text-[28px]">12</div>
              <div className="text-[6px] font-medium text-emerald-300 sm:text-[7px]">+18%</div>
            </div>
            <Sparkline />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
              <div className="text-[6px] uppercase tracking-wider text-white/35 sm:text-[7px]">{c.phone.approvals}</div>
              <div className="mt-1 text-[15px] font-semibold text-white sm:text-[17px]">04</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
              <div className="text-[6px] uppercase tracking-wider text-white/35 sm:text-[7px]">{c.phone.teams}</div>
              <div className="mt-1 text-[15px] font-semibold text-white sm:text-[17px]">08</div>
            </div>
          </div>
          <div className="mt-3 text-[6px] uppercase tracking-[0.18em] text-white/30 sm:text-[7px]">{c.phone.triage}</div>
          <div className="mt-1.5 space-y-1.5">
            <PhoneRow tone="bg-red-400" label={c.phone.med} time="2m" />
            <PhoneRow tone="bg-amber-400" label={c.phone.flood} time="6m" />
            <PhoneRow tone="bg-emerald-400" label={c.phone.social} time="12m" />
          </div>
        </div>
        <div className="absolute inset-x-3 bottom-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 text-center text-[6px] text-white/30 sm:text-[7px]">{c.phone.now}</div>
      </div>
    </div>
  );
}

export function PhoneB({ c }: { c: Copy }) {
  return (
    <div className="absolute right-0 top-16 w-[160px] rotate-[6deg] rounded-[2.2rem] border border-white/15 bg-[#070a10] p-1.5 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)] sm:top-20 sm:w-[196px] sm:rounded-[2.6rem] lg:top-24 lg:w-[218px]">
      <div className="relative h-[350px] w-full overflow-hidden rounded-[1.9rem] bg-[#0a0f18] sm:h-[420px] sm:rounded-[2.3rem] lg:h-[454px]">
        <div className="absolute left-1/2 top-2 z-10 h-3 w-12 -translate-x-1/2 rounded-full bg-black/80" />
        <div className="px-3 pt-6 sm:px-3.5 sm:pt-7">
          <div className="flex items-center justify-between">
            <div className="text-[10px] font-medium text-white sm:text-[11px]">{c.phone.incidents}</div>
            <div className="h-5 w-5 rounded-md border border-white/10 bg-white/[0.04]" />
          </div>
          <div className="mt-2 flex items-center gap-1">
            <span className="rounded-full bg-white px-2 py-0.5 text-[6px] font-semibold text-[#0b1220] sm:text-[7px]">{c.phone.all}</span>
            <span className="rounded-full border border-white/10 px-2 py-0.5 text-[6px] text-white/40 sm:text-[7px]">{c.phone.critical}</span>
          </div>
          <div className="mt-2.5 space-y-1.5">
            <IncidentRow label={c.phone.med} tone="text-red-300" sev="P1" />
            <IncidentRow label={c.phone.flood} tone="text-amber-300" sev="P2" />
            <IncidentRow label={c.phone.social} tone="text-emerald-300" sev="P3" />
          </div>
          <div className="relative mt-2.5 h-[104px] overflow-hidden rounded-xl border border-white/10 bg-[#08101f] sm:h-[124px]">
            <svg viewBox="0 0 200 130" className="absolute inset-0 h-full w-full" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 92 C40 70 60 100 100 82 C140 64 160 88 200 66" fill="none" stroke="#1d6bff" strokeWidth="1" opacity=".35" />
              <path d="M0 60 C50 44 80 72 120 52 C160 32 180 52 200 40" fill="none" stroke="#1d6bff" strokeWidth="1" opacity=".2" />
              <path d="M52 0 L52 130 M116 0 L116 130 M0 46 L200 46" stroke="#ffffff" strokeWidth=".4" opacity=".06" />
            </svg>
            <span className="absolute left-[34%] top-[42%] h-2 w-2 rounded-full bg-red-400 shadow-[0_0_0_4px_rgba(248,113,113,0.18)]" />
            <span className="absolute left-[62%] top-[58%] h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_0_4px_rgba(251,191,36,0.18)]" />
            <span className="absolute left-[68%] top-[30%] h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </div>
          <div className="mt-2 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5">
            <span className="text-[6px] text-white/40 sm:text-[7px]">{c.hero.approval}</span>
            <span className="flex h-3 w-5 items-center rounded-full bg-[#2e7cff] px-0.5"><span className="ml-auto h-2 w-2 rounded-full bg-white" /></span>
          </div>
        </div>
        <div className="absolute inset-x-4 bottom-2 flex items-center justify-around text-white/25">
          <Activity size={9} /><MapPin size={9} /><Shield size={9} /><Users size={9} />
        </div>
      </div>
    </div>
  );
}

export function AboutVisual({ c }: { c: Copy }) {
  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div className="absolute -inset-6 opacity-70" aria-hidden="true">
        <svg viewBox="0 0 500 560" className="h-full w-full">
          <defs>
            <linearGradient id="splashA" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#2e7cff" /><stop offset="1" stopColor="#0a2e73" />
            </linearGradient>
          </defs>
          <path d="M96 92 C40 170 52 300 120 372 C150 406 190 392 180 350 C166 292 210 240 186 176 C168 128 120 68 96 92 Z" fill="url(#splashA)" opacity=".5" style={{ filter: "blur(2px)" }} />
          <path d="M372 108 C430 150 448 250 420 330 C404 376 360 400 346 360 C330 316 372 268 356 214 C344 174 340 96 372 108 Z" fill="url(#splashA)" opacity=".45" />
          <circle cx="404" cy="402" r="7" fill="#2e7cff" opacity=".6" />
          <circle cx="72" cy="330" r="5" fill="#2e7cff" opacity=".5" />
          <circle cx="90" cy="150" r="3" fill="#2e7cff" opacity=".7" />
        </svg>
      </div>
      <div className="relative aspect-[4/5] overflow-hidden bg-[#080d16]" style={{ borderRadius: "46% 54% 57% 43% / 56% 44% 56% 44%" }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_22%,rgba(46,124,255,0.4),transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_80%,rgba(10,46,115,0.55),transparent_60%)]" />
        <svg viewBox="0 0 400 500" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g stroke="#7db3ff" strokeWidth=".7" opacity=".18">
            <circle cx="200" cy="230" r="60" fill="none" />
            <circle cx="200" cy="230" r="110" fill="none" />
            <circle cx="200" cy="230" r="160" fill="none" />
            <path d="M40 230 H360 M200 70 V390" />
          </g>
          <g fill="#8fc0ff">
            <circle cx="200" cy="120" r="3.5" /><circle cx="130" cy="190" r="2.5" />
            <circle cx="282" cy="176" r="2.5" /><circle cx="154" cy="292" r="3" />
            <circle cx="252" cy="300" r="2.5" /><circle cx="310" cy="240" r="2" />
          </g>
          <g stroke="#5ea2ff" strokeWidth=".8" opacity=".5">
            <path d="M200 120 L130 190 L154 292 L252 300 L282 176 Z" fill="none" />
            <path d="M130 190 L282 176 M154 292 L310 240" fill="none" />
          </g>
          <circle cx="200" cy="230" r="8" fill="#5ea2ff" />
          <circle cx="200" cy="230" r="18" fill="none" stroke="#5ea2ff" strokeWidth="1" opacity=".5" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#05070d] to-transparent" />
        <div className="absolute bottom-8 left-8 right-8">
          <div className="text-[9px] uppercase tracking-[0.24em] text-blue-200/50">{c.about.visualKicker}</div>
          <div className="mt-1 text-sm font-medium text-white">{c.about.visual}</div>
        </div>
      </div>
    </div>
  );
}

export function MiniNetwork() {
  const points: [number, number][] = [[30, 60], [80, 30], [130, 54], [184, 24], [214, 58], [110, 74], [160, 78]];
  return (
    <svg viewBox="0 0 240 90" className="w-full" fill="none" aria-hidden="true">
      <g stroke="#5ea2ff" strokeWidth=".8" opacity=".5">
        <path d="M30 60 L80 30 L130 54 L184 24 L214 58" />
        <path d="M80 30 L110 74 L130 54 L160 78" />
      </g>
      <g fill="#8fc0ff">
        {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === 2 ? 3.2 : 2.2} />)}
      </g>
    </svg>
  );
}

export function ScenarioMini({ kind }: { kind: string }) {
  const map: Record<string, { label: string; accent: string; tint: string }> = {
    medical: { label: "MEDICAL", accent: "#f87171", tint: "rgba(248,113,113,.14)" },
    flood: { label: "FLOOD", accent: "#60a5fa", tint: "rgba(96,165,250,.14)" },
    social: { label: "SOCIAL", accent: "#fbbf24", tint: "rgba(251,191,36,.14)" },
  };
  const t = map[kind] || map.medical;
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#080c15] p-3">
      <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.18em] text-white/30">
        <span>VITALINK</span>
        <span className="flex items-center gap-1"><span className="h-1 w-1 rounded-full bg-emerald-400" /> live</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <div className="text-[11px] font-medium text-white">Incident Twin</div>
        <span className="rounded border px-1.5 py-0.5 text-[7px] font-semibold" style={{ color: t.accent, borderColor: `${t.accent}55`, background: t.tint }}>{t.label}</span>
      </div>
      <div className="mt-2.5 rounded-lg border border-white/10 bg-white/[0.03] p-2">
        <div className="text-[6px] uppercase tracking-wider text-white/30">Signal</div>
        <div className="mt-2 flex h-12 items-end gap-1">
          {[40, 70, 52, 88, 64, 76, 48, 92, 58, 80].map((h, i) => (
            <div key={i} className="flex-1 rounded-sm" style={{ height: `${h}%`, background: i === 7 ? t.accent : "rgba(255,255,255,.12)" }} />
          ))}
        </div>
      </div>
      <div className="mt-2 space-y-1.5">
        <div className="flex justify-between rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5"><span className="text-[7px] text-white/45">Location</span><span className="text-[7px] text-white/70">Luanda</span></div>
        <div className="flex justify-between rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5"><span className="text-[7px] text-white/45">Evidence</span><span className="text-[7px] text-white/70">03 files</span></div>
      </div>
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5">
        <span className="text-[7px] text-white/45">Approval</span>
        <span className="text-[7px] font-medium" style={{ color: t.accent }}>Pending</span>
      </div>
    </div>
  );
}

export function Cube() {
  return (
    <div className="relative mx-auto h-[260px] w-[260px] sm:h-[320px] sm:w-[320px]">
      <div className="absolute inset-6 rounded-full bg-[#2e7cff]/30 blur-3xl" />
      <div className="absolute inset-0 animate-float">
        <svg viewBox="0 0 300 300" className="h-full w-full drop-shadow-[0_20px_60px_rgba(46,124,255,0.35)]" aria-hidden="true">
          <defs>
            <linearGradient id="cubeTop" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#9cc6ff" /><stop offset="1" stopColor="#2e7cff" /></linearGradient>
            <linearGradient id="cubeLeft" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#2e7cff" /><stop offset="1" stopColor="#0a2e73" /></linearGradient>
            <linearGradient id="cubeRight" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5ea2ff" /><stop offset="1" stopColor="#0a1a3a" /></linearGradient>
          </defs>
          <polygon points="150,42 244,98 150,154 56,98" fill="url(#cubeTop)" opacity=".95" />
          <polygon points="56,98 150,154 150,258 56,202" fill="url(#cubeLeft)" opacity=".9" />
          <polygon points="244,98 150,154 150,258 244,202" fill="url(#cubeRight)" opacity=".9" />
          <g fill="none" stroke="#bfd8ff" strokeWidth="1" opacity=".55">
            <polygon points="150,42 244,98 150,154 56,98" />
            <path d="M56 98 V202 L150 258 V154 M244 98 V202 L150 258" />
          </g>
          <g stroke="#9cc6ff" strokeWidth=".6" opacity=".25">
            <path d="M56 98 L244 202 M244 98 L56 202 M150 42 V258" />
          </g>
        </svg>
      </div>
      <div className="absolute inset-0 rounded-full border border-[#1d6bff]/20" />
      <div className="absolute inset-8 rounded-full border border-[#1d6bff]/10" />
    </div>
  );
}

