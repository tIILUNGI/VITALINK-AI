import { NavLink, Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { AlertTriangle, FileInput, LayoutDashboard, Map, ScrollText, ShieldCheck, Waypoints, LogOut, Bell, Shield, Settings, X, ChevronRight, UserCircle } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/auth";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import { get, post } from "../services/api";

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const qc = useQueryClient();
  const [openNotif, setOpenNotif] = useState(false);
  const { data: notifData } = useQuery({ queryKey: ["notifications"], queryFn: () => get<any>("/notifications"), refetchInterval: 10000 });

  const nav = [
    { to: "/app", label: t("nav.dashboard"), icon: LayoutDashboard, end: true },
    { to: "/app/intake", label: t("nav.intake"), icon: FileInput },
    { to: "/app/submissions", label: t("nav.submissions"), icon: ScrollText },
    { to: "/app/twins", label: t("nav.twins"), icon: Waypoints },
    { to: "/app/actions", label: t("nav.actions"), icon: AlertTriangle },
    { to: "/app/map", label: t("nav.map"), icon: Map },
    { to: "/app/audit", label: t("nav.audit"), icon: ShieldCheck },
    { to: "/app/settings", label: t("nav.settings"), icon: Settings },
    { to: "/app/profile", label: t("nav.profile"), icon: UserCircle },
  ];
  const current = nav.find(n => n.end ? location.pathname === n.to : location.pathname.startsWith(n.to));

  async function markRead(id: string) { await post(`/notifications/${id}/read`, {}); qc.invalidateQueries({ queryKey: ["notifications"] }); }
  async function readAll() { await post("/notifications/read-all", {}); qc.invalidateQueries({ queryKey: ["notifications"] }); }

  return (
    <div className="h-screen overflow-hidden bg-[#f3f6fb] text-slate-900 flex">
      <aside className="w-72 bg-[#0b2a4a] text-white flex flex-col shrink-0 h-screen sticky top-0 overflow-hidden border-r border-white/5">
        <div className="px-5 py-4 border-b border-white/10">
          <Link to="/app" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-white/10 flex items-center justify-center ring-1 ring-white/10"><Shield size={18} className="text-blue-200" /></div>
            <div className="min-w-0">
              <div className="font-bold tracking-wide text-white text-sm">{t("brand.name")}</div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-blue-200/60 truncate">{t("header.subtitle")}</div>
            </div>
          </Link>
        </div>

        <div className="px-3 py-4 flex-1 min-h-0">
          <div className="text-[10px] uppercase tracking-[0.2em] text-blue-200/45 px-3 mb-2">{t("nav.operations")}</div>
          <nav className="space-y-0.5">
            {nav.map(({ to, label, icon: Icon, end }: any) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `group flex items-center gap-3 px-3 py-2 rounded-md text-[13px] transition ${isActive ? "bg-white/12 text-white font-medium" : "text-blue-100/75 hover:bg-white/6 hover:text-white"}`}>
                <Icon size={16} className="shrink-0" />
                <span className="flex-1 truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="p-3 border-t border-white/10">
          <Link to="/app/profile" className="flex items-center gap-3 px-3 py-2 mb-2 rounded-md hover:bg-white/5 transition">
            {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" /> : <div className="w-8 h-8 rounded-full bg-white/15 text-white text-xs font-semibold flex items-center justify-center">{(user?.name || "U").slice(0,1)}</div>}
            <div className="min-w-0"><div className="text-sm font-medium text-white truncate">{user?.name}</div><div className="text-[11px] text-blue-200/60 truncate">{user?.role}</div></div>
          </Link>
          <button onClick={() => { logout(); navigate("/login"); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-[13px] text-blue-100/75 hover:bg-white/5 hover:text-white transition">
            <LogOut size={15} /> {t("nav.signout")}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#0b2a4a] truncate">{current?.label || t("header.title")}</div>
            <div className="text-xs text-slate-500 truncate">{t("header.subtitle")}</div>
          </div>
          <div className="flex items-center gap-3 relative">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-600"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>{t("header.online")}</div>
            <LanguageToggle />
            <button onClick={() => setOpenNotif(v => !v)} className="relative w-9 h-9 rounded-md bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50">
              <Bell size={16} />
              {(notifData?.unread || 0) > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] flex items-center justify-center">{notifData.unread}</span>}
            </button>
            <Link to="/app/profile" className="hidden md:flex items-center gap-2 pl-3 border-l border-slate-200 hover:opacity-80">
              {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-200" /> : <div className="w-8 h-8 rounded-full bg-[#0b2a4a] text-white text-xs font-semibold flex items-center justify-center">{(user?.name || "U").slice(0,1)}</div>}
              <div className="text-xs"><div className="font-medium text-slate-800 leading-tight">{user?.name}</div><div className="text-slate-500">{user?.role}</div></div>
            </Link>
            {openNotif && (
              <div className="absolute right-0 top-12 w-[380px] bg-white border border-slate-200 rounded-lg shadow-xl z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between"><div className="font-semibold text-[#0b2a4a]">{t("notif.title")}</div><div className="flex gap-2"><button onClick={readAll} className="text-xs text-blue-700 hover:underline">{t("notif.readAll")}</button><button onClick={()=>setOpenNotif(false)}><X size={14}/></button></div></div>
                <div className="max-h-[360px] overflow-auto">
                  {(notifData?.notifications || []).length === 0 && <div className="p-4 text-sm text-slate-500">{t("notif.empty")}</div>}
                  {(notifData?.notifications || []).map((n: any) => (
                    <div key={n.id} className={`px-4 py-3 border-b border-slate-100 ${n.read ? "bg-white" : "bg-blue-50/40"}`}>
                      <div className="flex justify-between gap-2"><div className="text-sm font-medium text-slate-900">{n.title}</div>{!n.read && <button onClick={()=>markRead(n.id)} className="text-[11px] text-blue-700">{t("notif.read")}</button>}</div>
                      <div className="text-xs text-slate-600 mt-0.5">{n.message}</div>
                      <div className="text-[11px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-[1600px] mx-auto min-h-full flex flex-col">
            <div className="flex-1"><Outlet /></div>
            <footer className="pt-8 mt-8 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row justify-between gap-2">
              <div>{t("brand.name")}</div>
              <div>{t("brand.mission")}</div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
