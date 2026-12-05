import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity, ArrowUpRight, Brain, CheckCircle2, ChevronLeft, ChevronRight,
  Github, Layers, Linkedin, Mail, MapPin, Menu, Network, Quote, Shield, Star,
  Twitter, Users, X, Zap
} from "lucide-react";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";

const COPY = {
  en: {
    nav: [
      { label: "Platform", href: "#platform" },
      { label: "About", href: "#about" },
      { label: "Capabilities", href: "#capabilities" },
      { label: "Process", href: "#process" },
      { label: "Impact", href: "#impact" },
    ],
    headerCta: "Enter platform",
    hero: {
      kicker: "Operational intelligence platform",
      t1: "Turning human signals into",
      accent: "verified response",
      t2: "that saves lives.",
      desc: "VITALINK AI turns multimodal reports, including text, audio, image, document and location, into structured operational intelligence, with Digital Twins and human approval.",
      cta: "Explore the platform",
      report: "or submit a public report",
      live: "Operational system · Live",
      approval: "Human approval active",
    },
    about: {
      kicker: "About the platform",
      t1: "Technology is the medium.",
      accent: "Human coordination",
      t2: "is the superpower.",
      desc: "VITALINK AI was designed for teams responding to emergencies and social needs. We combine multimodal intake, AI-assisted analysis and human verification to cut noise and accelerate decisions.",
      visualKicker: "Operational field",
      visual: "Signals → Context → Decision",
      stats: [
        { v: "05", l: "Input channels" },
        { v: "03", l: "Operational scenarios" },
        { v: "100%", l: "Auditable decisions" },
      ],
    },
    cap: {
      kicker: "Capabilities",
      t1: "Intelligence with",
      accent: "purpose.",
      desc: "Every capability is built for a real operational flow: no noise, no shortcuts, no irreversible automatic decisions.",
      big: { eyebrow: "Core", title: "Digital Twin", sub: "Engine", desc: "Living twins of incidents, communities and resources, updated in real time." },
      cards: [
        { title: "Multimodal intake", desc: "Text, audio, image, document and location in a single flow.", tags: "TEXT · AUDIO · IMAGE", value: 100 },
        { title: "Assisted analysis", desc: "Classification, risk and missing information with AI plus fallback.", tags: "GEMINI · FALLBACK", value: 96 },
        { title: "Human approval", desc: "No critical action runs without a human decision.", tags: "HUMAN-IN-THE-LOOP", value: 100 },
        { title: "Real-time sync", desc: "WebSocket keeps teams and dashboards aligned.", tags: "WEBSOCKET", value: 94 },
        { title: "Geo intelligence", desc: "Map, location and spatial correlation of incidents.", tags: "POSTGIS · LEAFLET", value: 90 },
      ],
    },
    sc: {
      kicker: "Use cases",
      t1: "Responses that create",
      accent: "real impact.",
      desc: "Three operational scenarios demonstrate the full flow, from public report to approved action.",
      cta: "View all scenarios",
      cards: [
        { title: "Medical emergency", desc: "Voice or text report with location, critical triage and response recommendation.", tags: ["Audio", "Map", "Critical"], kind: "medical" },
        { title: "Flood", desc: "Correlation of multiple reports and evidence to assess risk and prioritize zones.", tags: ["Image", "Correlation", "Risk"], kind: "flood" },
        { title: "Social assistance", desc: "Structured request with missing-information flags and institutional referral.", tags: ["Document", "Case", "Referral"], kind: "social" },
      ],
    },
    proc: {
      kicker: "Process",
      t1: "The journey that",
      accent: "guides response.",
      steps: [
        { n: "01", title: "Intake", desc: "Public or internal report, multimodal, with location and evidence." },
        { n: "02", title: "Analysis", desc: "Signal extraction, classification, risk and verification flags." },
        { n: "03", title: "Verification", desc: "Human review, evidence correlation and Digital Twin update." },
        { n: "04", title: "Action", desc: "Recommendation, approval and follow-up through resolution." },
      ],
    },
    test: {
      kicker: "Validation",
      t1: "Teams that",
      accent: "coordinate",
      t2: "with VITALINK.",
      note: "Illustrative pilot feedback",
      items: [
        { quote: "The noise disappeared. We started seeing priorities, not an endless list of alerts.", role: "Emergency Coordination", org: "Pilot program" },
        { quote: "Human approval gives us the confidence to act. AI suggests, the team decides.", role: "Civil Protection", org: "Pilot program" },
        { quote: "Every case has context, evidence and history. Coordination no longer starts from scratch.", role: "Social Services", org: "Pilot program" },
      ],
    },
    cta: {
      kicker: "Let's coordinate",
      t1: "Have a",
      accent: "mission",
      t2: "in mind?",
      desc: "Talk to the team or submit a report on the public portal. Response starts with a signal.",
      button: "Request access",
      report: "Submit a public report",
    },
    footer: {
      tagline: "Intelligence & Response Coordination",
      nav: "Navigation",
      resources: "Resources",
      contact: "Contact",
      res: ["Public report portal", "Documentation", "API", "Security"],
      contactItems: ["hello@vitalink.ai", "Luanda, Angola", "Mon-Fri, 08:00-18:00"],
      build: "Let's build something that matters.",
      rights: "© 2026 VITALINK AI. All rights reserved.",
    },
    phone: {
      greeting: "Hello, Coordination", overview: "Overview", active: "Active incidents",
      approvals: "Approvals", teams: "Teams", triage: "Triage queue", incidents: "Incidents",
      all: "All", critical: "Critical", med: "Medical emergency", flood: "Flood, Sambizanga",
      social: "Social support", now: "Updated now",
    },
  },
  pt: {
    nav: [
      { label: "Plataforma", href: "#platform" },
      { label: "Sobre", href: "#about" },
      { label: "Capacidades", href: "#capabilities" },
      { label: "Processo", href: "#process" },
      { label: "Impacto", href: "#impact" },
    ],
    headerCta: "Entrar na plataforma",
    hero: {
      kicker: "Plataforma de inteligência operacional",
      t1: "Transformar sinais humanos em",
      accent: "resposta verificada",
      t2: "que salva vidas.",
      desc: "A VITALINK AI converte relatos multimodais, como texto, áudio, imagem, documento e localização, em inteligência operacional estruturada, com Digital Twins e aprovação humana.",
      cta: "Explorar a plataforma",
      report: "ou submeter um relato público",
      live: "Sistema operacional · Live",
      approval: "Aprovação humana ativa",
    },
    about: {
      kicker: "Sobre a plataforma",
      t1: "A tecnologia é o meio.",
      accent: "A coordenação humana",
      t2: "é o superpoder.",
      desc: "A VITALINK AI foi desenhada para equipas que respondem a emergências e necessidades sociais. Combinamos intake multimodal, análise assistida por IA e verificação humana para reduzir ruído e acelerar decisões.",
      visualKicker: "Campo operacional",
      visual: "Sinais → Contexto → Decisão",
      stats: [
        { v: "05", l: "Canais de entrada" },
        { v: "03", l: "Cenários operacionais" },
        { v: "100%", l: "Decisões auditáveis" },
      ],
    },
    cap: {
      kicker: "Capacidades",
      t1: "Inteligência com",
      accent: "propósito.",
      desc: "Cada capacidade foi construída para um fluxo operacional real: sem ruído, sem atalhos, sem decisões automáticas irreversíveis.",
      big: { eyebrow: "Core", title: "Digital Twin", sub: "Engine", desc: "Gémeos digitais de incidentes, comunidades e recursos, atualizados em tempo real." },
      cards: [
        { title: "Intake multimodal", desc: "Texto, áudio, imagem, documento e localização num único fluxo.", tags: "TEXTO · ÁUDIO · IMAGEM", value: 100 },
        { title: "Análise assistida", desc: "Classificação, risco e informação em falta com IA e fallback.", tags: "GEMINI · FALLBACK", value: 96 },
        { title: "Aprovação humana", desc: "Nenhuma ação crítica é executada sem decisão humana.", tags: "HUMAN-IN-THE-LOOP", value: 100 },
        { title: "Sincronização em tempo real", desc: "WebSocket mantém equipas e painéis alinhados.", tags: "WEBSOCKET", value: 94 },
        { title: "Inteligência geográfica", desc: "Mapa, localização e correlação espacial de ocorrências.", tags: "POSTGIS · LEAFLET", value: 90 },
      ],
    },
    sc: {
      kicker: "Cenários",
      t1: "Respostas que criam",
      accent: "impacto real.",
      desc: "Três cenários operacionais demonstram o fluxo completo, do relato público à ação aprovada.",
      cta: "Ver todos os cenários",
      cards: [
        { title: "Emergência médica", desc: "Relato por voz ou texto com localização, triagem crítica e recomendação de resposta.", tags: ["Áudio", "Mapa", "Crítico"], kind: "medical" },
        { title: "Inundação", desc: "Correlação de múltiplos relatos e evidências para avaliar risco e priorizar zonas.", tags: ["Imagem", "Correlação", "Risco"], kind: "flood" },
        { title: "Assistência social", desc: "Pedido estruturado com flags de informação em falta e encaminhamento institucional.", tags: ["Documento", "Caso", "Encaminhamento"], kind: "social" },
      ],
    },
    proc: {
      kicker: "Processo",
      t1: "O percurso que",
      accent: "orienta a resposta.",
      steps: [
        { n: "01", title: "Receção", desc: "Relato público ou interno, multimodal, com localização e evidências." },
        { n: "02", title: "Análise", desc: "Extração de sinais, classificação, risco e flags de verificação." },
        { n: "03", title: "Verificação", desc: "Revisão humana, correlação de evidências e atualização do Digital Twin." },
        { n: "04", title: "Ação", desc: "Recomendação, aprovação e acompanhamento até à resolução." },
      ],
    },
    test: {
      kicker: "Validação",
      t1: "Equipas que",
      accent: "coordenam",
      t2: "com a VITALINK.",
      note: "Feedback ilustrativo de piloto",
      items: [
        { quote: "O ruído desapareceu. Passámos a ver prioridades, não uma lista infinita de alertas.", role: "Coordenação de Emergência", org: "Programa piloto" },
        { quote: "A aprovação humana dá-nos confiança para agir. A IA sugere, a equipa decide.", role: "Proteção Civil", org: "Programa piloto" },
        { quote: "Cada caso tem contexto, evidências e histórico. A coordenação deixou de recomeçar do zero.", role: "Serviços Sociais", org: "Programa piloto" },
      ],
    },
    cta: {
      kicker: "Vamos coordenar",
      t1: "Tem uma",
      accent: "missão",
      t2: "em mente?",
      desc: "Fale com a equipa ou submeta um relato no portal público. A resposta começa com um sinal.",
      button: "Solicitar acesso",
      report: "Submeter um relato público",
    },
    footer: {
      tagline: "Inteligência & Coordenação de Resposta",
      nav: "Navegação",
      resources: "Recursos",
      contact: "Contacto",
      res: ["Portal de relato público", "Documentação", "API", "Segurança"],
      contactItems: ["hello@vitalink.ai", "Luanda, Angola", "Seg-Sex, 08:00-18:00"],
      build: "Vamos construir algo que importa.",
      rights: "© 2026 VITALINK AI. Todos os direitos reservados.",
    },
    phone: {
      greeting: "Olá, Coordenação", overview: "Visão geral", active: "Ocorrências ativas",
      approvals: "Aprovações", teams: "Equipas", triage: "Fila de triagem", incidents: "Ocorrências",
      all: "Todas", critical: "Críticas", med: "Emergência médica", flood: "Inundação, Sambizanga",
      social: "Apoio social", now: "Atualizado agora",
    },
  },
};

type Copy = typeof COPY.en;

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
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

function Logo({ dark = false }: { dark?: boolean }) {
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

function Kicker({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "light" }) {
  const light = tone === "light";
  return (
    <div className={`flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] ${light ? "text-[#111318]/45" : "text-white/45"}`}>
      <span className={`h-px w-6 ${light ? "bg-[#1d6bff]" : "bg-[#2e7cff]"}`} />
      {children}
    </div>
  );
}

function CTAButton({ to, children, tone = "dark", className = "" }: { to: string; children: React.ReactNode; tone?: "dark" | "light"; className?: string }) {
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

function Wave({ fill }: { fill: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 leading-[0]">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[64px] w-full md:h-[104px]" aria-hidden="true">
        <path fill={fill} d="M0,120 L1440,120 L1440,52 C1272,96 1092,18 912,42 C732,66 552,110 372,84 C192,58 78,20 0,56 Z" />
      </svg>
    </div>
  );
}

function Ribbons({ id, soft = false }: { id: string; soft?: boolean }) {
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

function Sparkline() {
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

function PhoneA({ c }: { c: Copy }) {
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

function PhoneB({ c }: { c: Copy }) {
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

function AboutVisual({ c }: { c: Copy }) {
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

function MiniNetwork() {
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

function ScenarioMini({ kind }: { kind: string }) {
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

function Cube() {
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

const NAV_HREFS = ["#platform", "#about", "#capabilities", "#process", "#impact"];
const RES_HREFS = ["/report", "https://github.com/tIILUNGI/VITALINK-AI#readme", "https://github.com/tIILUNGI/VITALINK-AI", "#capabilities"];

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
