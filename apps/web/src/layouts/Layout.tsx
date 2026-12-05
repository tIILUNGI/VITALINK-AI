import { NavLink, Outlet, useNavigate, Link } from "react-router-dom";
import { AlertTriangle, FileInput, LayoutDashboard, Map, ScrollText, ShieldCheck, Waypoints, LogOut, Bell, Settings, X, UserCircle, Menu } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import BrandLogo from "../components/BrandLogo";
import { get, post } from "../services/api";

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { t, lang } = useI18n();
  const staticDemo = typeof window !== "undefined" && (/(\.|^)vercel\.app$/i.test(window.location.hostname) || import.meta.env.VITE_DEMO_MODE === "true");
  const qc = useQueryClient();
  const [openNotif, setOpenNotif] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const { data: notifData } = useQuery({ queryKey: ["notifications"], queryFn: () => get<any>("/notifications"), refetchInterval: 10000 });

  const navGroups = [
    {
      key: "nav.groupOperations",
      items: [
        { to: "/app", label: t("nav.dashboard"), icon: LayoutDashboard, end: true },
        { to: "/app/intake", label: t("nav.intake"), icon: FileInput },
        { to: "/app/submissions", label: t("nav.submissions"), icon: ScrollText },
      ],
    },
    {
      key: "nav.groupIntelligence",
      items: [
        { to: "/app/twins", label: t("nav.twins"), icon: Waypoints },
        { to: "/app/map", label: t("nav.map"), icon: Map },
        { to: "/app/actions", label: t("nav.actions"), icon: AlertTriangle },
      ],
    },
    {
      key: "nav.groupGovernance",
      items: [
        { to: "/app/audit", label: t("nav.audit"), icon: ShieldCheck },
      ],
    },
    {
      key: "nav.groupAccount",
      items: [
        { to: "/app/settings", label: t("nav.settings"), icon: Settings },
        { to: "/app/profile", label: t("nav.profile"), icon: UserCircle },
      ],
    },
  ];

  useEffect(() => {
    if (!mobileNav) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileNav(false); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileNav]);

  async function markRead(id: string) { await post(`/notifications/${id}/read`, {}); qc.invalidateQueries({ queryKey: ["notifications"] }); }
  async function readAll() { await post("/notifications/read-all", {}); qc.invalidateQueries({ queryKey: ["notifications"] }); }

  return (
    <div className="h-screen overflow-hidden bg-[#f4f2ec] text-[#111318] flex">
      <a
        href="#app-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#05070d] focus:shadow-lg"
      >
        {t("nav.skip")}
      </a>
      {mobileNav && (
        <button
          aria-label={t("nav.closeMenu")}
          onClick={() => setMobileNav(false)}
          className="fixed inset-0 z-40 bg-[#05070d]/75 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        id="app-sidebar"
        aria-label={t("nav.primary")}
        className={`fixed inset-y-0 left-0 z-50 w-[min(18rem,86vw)] bg-[#05070d] text-white flex flex-col shrink-0 h-screen overflow-hidden shadow-[0_0_60px_rgba(0,0,0,0.45)] sm:shadow-none transition-transform duration-200 lg:static lg:w-72 lg:translate-x-0 ${mobileNav ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="pointer-events-none absolute -right-28 top-1/4 h-72 w-72 rounded-full bg-[#1d6bff]/20 blur-[100px]" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#0a2e73]/30 blur-[100px]" />

        <div className="relative h-[72px] px-5 flex items-center justify-between shrink-0">
          <div><BrandLogo dark /></div>
          <button aria-label={t("nav.closeMenu")} onClick={() => setMobileNav(false)} className="lg:hidden w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ea2ff]"><X size={16} /></button>
        </div>

        <div className="relative px-3 py-5 flex-1 min-h-0 overflow-y-auto overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10">
          <nav aria-label={t("nav.primary")} className="space-y-5">
            {navGroups.map((group) => (
              <div key={group.key}>
                <div className="text-[9px] font-semibold uppercase tracking-[0.24em] text-white/40 px-3 mb-2 flex items-center gap-2">
                  <span className="h-px w-4 bg-[#1d6bff]" /> {t(group.key)}
                </div>
                <div className="space-y-1">
                  {group.items.map(({ to, label, icon: Icon, end }: any) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setMobileNav(false)}
                      className={({ isActive }) => `group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ea2ff] ${isActive ? "bg-white/[0.07] text-white font-medium" : "text-white/60 hover:bg-white/[0.04] hover:text-white"}`}
                    >
                      {({ isActive }) => (
                        <>
                          <span className={`absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-[#1d6bff] transition-opacity ${isActive ? "opacity-100" : "opacity-0"}`} />
                          <Icon size={16} className={`shrink-0 ${isActive ? "text-[#5ea2ff]" : "text-white/40 group-hover:text-white/70"}`} />
                          <span className="flex-1 truncate">{label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="relative p-3 border-t border-white/10">
          <Link to="/app/profile" className="flex items-center gap-3 px-3 py-2.5 mb-1 rounded-xl hover:bg-white/[0.05] transition">
            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20" /> : <div className="w-8 h-8 rounded-full bg-[#1d6bff]/20 text-white text-xs font-semibold flex items-center justify-center ring-1 ring-[#5ea2ff]/30">{(user?.name || "U").slice(0,1)}</div>}
            <div className="min-w-0"><div className="text-[13px] font-medium text-white truncate">{user?.name}</div><div className="text-[10px] uppercase tracking-[0.12em] text-white/35 truncate">{user?.role}</div></div>
          </Link>
          <button onClick={() => { logout(); navigate("/login"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] text-white/40 hover:bg-white/[0.04] hover:text-white transition">
            <LogOut size={15} /> {t("nav.signout")}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col bg-[#05070d]">
        <header className="h-[72px] bg-[#05070d] text-white px-4 sm:px-7 flex items-center justify-between lg:justify-end sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setMobileNav(true)}
              className="w-9 h-9 rounded-full border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ea2ff]"
              aria-label={t("nav.openMenu")}
              aria-expanded={mobileNav}
              aria-controls="app-sidebar"
            ><Menu size={16} /></button>
            <BrandLogo dark showText={false} className="scale-90 origin-left" />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 relative">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-white/60"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>{t("header.online")}</div>
            <LanguageToggle dark />
            <button
              onClick={() => setOpenNotif(v => !v)}
              className="relative w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/60 hover:bg-white/[0.08] hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5ea2ff]"
              aria-label={notifData?.unread ? `${t("notif.title")} (${notifData.unread})` : t("notif.title")}
              aria-expanded={openNotif}
              aria-haspopup="dialog"
            >
              <Bell size={15} />
              {(notifData?.unread || 0) > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1d6bff] text-white text-[10px] flex items-center justify-center ring-2 ring-[#05070d]">{notifData.unread}</span>}
            </button>
            <Link to="/app/profile" className="hidden md:flex items-center gap-2 pl-2 hover:opacity-80">
              {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20" /> : <div className="w-8 h-8 rounded-full bg-[#1d6bff]/20 text-white text-xs font-semibold flex items-center justify-center ring-1 ring-[#5ea2ff]/30">{(user?.name || "U").slice(0,1)}</div>}
              <div className="text-xs"><div className="font-medium text-white/85 leading-tight">{user?.name}</div><div className="text-[10px] uppercase tracking-[0.12em] text-white/35">{user?.role}</div></div>
            </Link>
            {openNotif && (
              <div role="dialog" aria-label={t("notif.title")} className="absolute right-0 top-12 w-[min(380px,calc(100vw-2rem))] bg-[#0a0f18] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between"><div className="font-medium text-white text-sm">{t("notif.title")}</div><div className="flex items-center gap-3"><button onClick={readAll} className="text-[11px] text-[#5ea2ff] hover:underline">{t("notif.readAll")}</button><button onClick={()=>setOpenNotif(false)} className="text-white/40 hover:text-white"><X size={14}/></button></div></div>
                <div className="max-h-[360px] overflow-auto">
                  {(notifData?.notifications || []).length === 0 && <div className="p-4 text-sm text-white/40">{t("notif.empty")}</div>}
                  {(notifData?.notifications || []).map((n: any) => (
                    <div key={n.id} className={`px-4 py-3 border-b border-white/[0.06] ${n.read ? "" : "bg-[#1d6bff]/10"}`}>
                      <div className="flex justify-between gap-2"><div className="text-[13px] font-medium text-white/85">{n.title}</div>{!n.read && <button onClick={()=>markRead(n.id)} className="text-[11px] text-[#5ea2ff]">{t("notif.read")}</button>}</div>
                      <div className="text-xs text-white/45 mt-0.5">{n.message}</div>
                      <div className="text-[10px] text-white/25 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main id="app-main" tabIndex={-1} className="flex-1 p-5 sm:p-7 overflow-auto bg-[#f4f2ec] rounded-tl-3xl lg:rounded-br-3xl focus:outline-none">
          <div className="max-w-[1600px] mx-auto min-h-full flex flex-col">
            <div className="flex-1">
              {staticDemo && (
                <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-50 px-4 py-3 text-[12px] text-amber-950">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-amber-500" />
                  <div>
                    <strong className="font-semibold">{lang === "pt" ? "Modo demonstração" : "Demonstration mode"}</strong>
                    <p className="mt-0.5 leading-relaxed">{lang === "pt" ? "Os dados apresentados são locais e ilustrativos. Este modo não é uma operação partilhada entre instituições." : "Displayed data is local and illustrative. This mode is not a shared operation between institutions."}</p>
                  </div>
                </div>
              )}
              <Suspense fallback={<div role="status" aria-live="polite" className="py-16 flex justify-center"><span className="h-6 w-6 animate-spin rounded-full border-2 border-[#111318]/15 border-t-[#1d6bff]" /><span className="sr-only">Loading</span></div>}>
                <Outlet />
              </Suspense>
            </div>
            <footer className="pt-8 mt-8 border-t border-[#111318]/10 text-[10px] uppercase tracking-[0.16em] text-[#111318]/55 flex flex-col sm:flex-row justify-between gap-2">
              <div>{t("brand.name")}</div>
              <div>{t("brand.mission")}</div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
