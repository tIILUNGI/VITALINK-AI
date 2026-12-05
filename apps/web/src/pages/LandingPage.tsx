import { useRef, useState } from "react";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import { COPY } from "../components/landing/copy";
import { AboutSection, CapabilitiesSection, CtaSection, FooterSection, HeroSection, ProcessSection, ScenariosSection, TestimonialsSection } from "../components/landing/sections";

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
      <HeroSection c={c} token={token} lang={lang} staticDemo={staticDemo} menu={menu} setMenu={setMenu} />
      <AboutSection c={c} disclosure={disclosure} />
      <CapabilitiesSection c={c} lang={lang} />
      <ScenariosSection c={c} scroller={scroller} scrollScenarios={scrollScenarios} />
      <ProcessSection c={c} />
      <TestimonialsSection c={c} />
      <CtaSection c={c} />
      <FooterSection c={c} />
    </div>
  );
}
