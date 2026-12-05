import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { get, post } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import { AlertTriangle, Clock, CheckCircle2, Activity, ArrowRight, Filter } from "lucide-react";
import { Link } from "react-router-dom";
import type { ActionItem, DashboardData, Submission, Twin } from "../types";

const SEV_COLORS: Record<string, string> = { CRITICAL: "#dc2626", HIGH: "#d97706", MEDIUM: "#2563eb", LOW: "#059669", INFO: "#64748b" };
const FALLBACK = ["#111318", "#1d6bff", "#5ea2ff", "#d97706", "#dc2626", "#059669"];

function dayKey(d: string | Date) { const dt = new Date(d); return `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`; }

export default function DashboardPage() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const [range, setRange] = useState<"7d"|"30d"|"all">("30d");
  const [focus, setFocus] = useState<string | null>(null);
  const { data: dash } = useQuery({ queryKey: ["dashboard"], queryFn: () => get<DashboardData>("/dashboard") });
  const { data: subsData } = useQuery({ queryKey: ["submissions"], queryFn: () => get<{ submissions: Submission[] }>("/submissions"), refetchInterval: 15000 });
  const { data: actionsData } = useQuery({ queryKey: ["actions"], queryFn: () => get<{ actions: ActionItem[] }>("/actions"), refetchInterval: 15000 });
  const { data: twinsData } = useQuery({ queryKey: ["twins"], queryFn: () => get<{ twins: Twin[] }>("/twins"), refetchInterval: 15000 });

  const subs = subsData?.submissions || [];
  const actions = actionsData?.actions || [];
  const twins = twinsData?.twins || [];

  const filteredSubs = useMemo(() => {
    const now = Date.now();
    const ms = range === "7d" ? 7*86400000 : range === "30d" ? 30*86400000 : Infinity;
    return subs.filter((s) => now - new Date(s.createdAt).getTime() <= ms);
  }, [subs, range]);

  const trend = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of filteredSubs) { const k = dayKey(s.createdAt); map.set(k, (map.get(k)||0)+1); }
    return Array.from(map.entries()).sort(([a],[b])=>a.localeCompare(b)).map(([date,value])=>({date: date.slice(5), value}));
  }, [filteredSubs]);

  const byType = useMemo(() => {
    const m = new Map<string, number>();
    for (const s of filteredSubs) { const k = (s.type||"OTHER").replace(/_/g," "); m.set(k,(m.get(k)||0)+1); }
    return Array.from(m.entries()).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value);
  }, [filteredSubs]);

  const bySeverity = useMemo(() => {
    const m = new Map<string, number>();
    for (const tw of twins) m.set(tw.severity, (m.get(tw.severity)||0)+1);
    return Array.from(m.entries()).map(([name,value])=>({name,value}));
  }, [twins]);

  const pendingActions = actions.filter((a)=>a.status==="PENDING_APPROVAL");
  const queue = subs.filter((s)=>["RECEIVED","ANALYZING","NEEDS_VERIFICATION"].includes(s.status)).slice(0,6);

  async function approve(id:string){ await post(`/actions/${id}/approve`,{approved:true}); qc.invalidateQueries({queryKey:["actions"]}); qc.invalidateQueries({queryKey:["dashboard"]}); }

  const kpis = [
    { l: t("dash.received"), v: dash?.received ?? subs.length, icon: Activity },
    { l: t("dash.pending"), v: dash?.pending ?? queue.length, icon: Clock },
    { l: t("queue.pendingApprovals"), v: pendingActions.length, icon: AlertTriangle },
    { l: t("dash.resolved"), v: dash?.resolved ?? 0, icon: CheckCircle2 },
  ];

  const tooltipStyle = { borderRadius: 12, border: "1px solid rgba(17,19,24,0.12)", boxShadow: "0 12px 30px -12px rgba(17,19,24,.25)", fontSize: 12 };

  return (
    <div className="vl-analytics-shell">
      <div className="vl-analytics-heading">
        <div>
          <div className="vl-kicker">{t("dash.kicker")}</div>
          <h1 className="mt-3 vl-app-title">{t("dash.title")}</h1>
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#111318]/50">{t("dash.desc")}</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter size={14} className="text-[#111318]/35"/>
          {(["7d","30d","all"] as const).map(r => (
            <button key={r} onClick={()=>setRange(r)} className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition ${range===r?"border-[#05070d] bg-[#05070d] text-white":"border-[#111318]/15 bg-white text-[#111318]/55 hover:bg-[#f7f6f1] hover:text-[#111318]"}`}>{r.toUpperCase()}</button>
          ))}
        </div>
      </div>

      <div className="vl-analytics-kpis">
        {kpis.map(k => (
          <div key={k.l} className="vl-analytics-kpi">
            <div className="flex items-start justify-between gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#111318]/40">{k.l}</span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1d6bff]/10 text-[#1d6bff]"><k.icon size={15} /></span>
            </div>
            <div className="mt-4 text-[30px] font-semibold leading-none tracking-[-0.04em] text-[#111318]">{k.v}</div>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-5">
        <div className="vl-analytics-card xl:col-span-2">
          <div className="vl-analytics-card-header flex items-center justify-between"><h2 className="font-medium text-white">{t("dash.chart.trend")}</h2><span className="text-[11px] text-white/45">{filteredSubs.length}</span></div>
          <div className="p-5 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{top:10,right:10,left:-20,bottom:0}}>
                <defs><linearGradient id="gCount" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#1d6bff" stopOpacity={0.2}/><stop offset="95%" stopColor="#1d6bff" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(17,19,24,0.08)" vertical={false} />
                <XAxis dataKey="date" tick={{fill:"#6b6f76",fontSize:11}} tickLine={false} axisLine={{stroke:"rgba(17,19,24,0.12)"}}/>
                <YAxis tick={{fill:"#6b6f76",fontSize:11}} tickLine={false} axisLine={false} allowDecimals={false}/>
                <Tooltip contentStyle={tooltipStyle} cursor={{stroke:"rgba(17,19,24,0.18)"}} />
                <Area type="monotone" dataKey="value" name={t("dash.table.submission")} stroke="#1d6bff" fill="url(#gCount)" strokeWidth={2} dot={false} activeDot={{r:4, fill:"#1d6bff"}}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vl-analytics-card">
          <div className="vl-analytics-card-header"><h2 className="font-medium text-white">{t("dash.chart.severity")}</h2></div>
          <div className="p-5 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart role="img" aria-label={t("dash.chart.severity")}>
                <Pie data={bySeverity} dataKey="value" nameKey="name" innerRadius={65} outerRadius={92} paddingAngle={2} stroke="none"
                  onClick={(d: { name?: string })=>setFocus(focus===d.name?null:(d.name ?? null))}>
                  {bySeverity.map((e,i)=><Cell key={e.name} aria-label={`${e.name}: ${e.value}`} fill={SEV_COLORS[e.name] || FALLBACK[i%FALLBACK.length]} opacity={!focus||focus===e.name?1:0.3} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend verticalAlign="bottom" iconType="circle" iconSize={8} formatter={(v)=> <span style={{color:"rgba(17,19,24,.6)",fontSize:12}}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-5">
        <div className="vl-analytics-card">
          <div className="vl-analytics-card-header"><h2 className="font-medium text-white">{t("dash.chart.type")}</h2></div>
          <div className="p-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byType} layout="vertical" margin={{top:0,right:16,left:8,bottom:0}} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(17,19,24,0.08)" horizontal={false} />
                <XAxis type="number" tick={{fill:"#6b6f76",fontSize:11}} tickLine={false} axisLine={{stroke:"rgba(17,19,24,0.12)"}} allowDecimals={false}/>
                <YAxis type="category" dataKey="name" tick={{fill:"#6b6f76",fontSize:11}} tickLine={false} axisLine={false} width={110}/>
                <Tooltip contentStyle={tooltipStyle} cursor={{fill:"#f4f2ec"}} />
                <Bar dataKey="value" name={t("dash.table.submission")} radius={[0,4,4,0]} onClick={(d: { name?: string })=>setFocus(focus===d.name?null:(d.name ?? null))}>
                  {byType.map((e)=> <Cell key={e.name} fill={focus===e.name?"#1d6bff":"#111318"} opacity={!focus||focus===e.name?1:0.4} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="vl-analytics-card">
          <div className="vl-analytics-card-header flex items-center justify-between"><h2 className="font-medium text-white">{t("queue.approvals")}</h2><Link to="/app/actions" className="text-[11px] text-[#7fb3ff] hover:underline flex items-center gap-1">{t("common.open")} <ArrowRight size={12}/></Link></div>
          <div role="region" aria-label={t("queue.approvals")} tabIndex={0} className="divide-y divide-[#111318]/10 max-h-72 overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6bff]">
            {pendingActions.length === 0 && <div className="p-5 text-sm text-[#111318]/45">{t("queue.emptyApprovals")}</div>}
            {pendingActions.slice(0,6).map((a)=>(
              <div key={a.id} className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0"><div className="font-medium text-[#111318] truncate">{a.title}</div><div className="text-xs text-[#111318]/45 truncate">{a.twin?.name || "N/D"} · {a.priority}</div></div>
                <button onClick={()=>approve(a.id)} className="shrink-0 rounded-full bg-[#1d6bff] px-3.5 py-1.5 text-[11px] font-medium text-white transition hover:bg-[#0f5ce0]">{t("common.approve")}</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="vl-analytics-card">
        <div className="vl-analytics-card-header flex items-center justify-between"><h2 className="font-medium text-white">{t("queue.triage")}</h2><Link to="/app/submissions" className="text-[11px] text-[#7fb3ff] hover:underline">{t("common.open")}</Link></div>
        <div role="region" aria-label={t("queue.triage")} tabIndex={0} className="overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6bff]">
          <table className="vl-table"><thead><tr><th className="vl-th">{t("dash.table.submission")}</th><th className="vl-th">{t("dash.table.type")}</th><th className="vl-th">{t("dash.table.status")}</th><th className="vl-th">{t("dash.table.created")}</th></tr></thead>
            <tbody>
              {queue.map((s)=>(<tr key={s.id} className="transition hover:bg-[#f7f6f1]"><td className="vl-td"><div className="font-medium text-[#111318]">{s.title||s.id.slice(0,8)}</div><div className="text-xs text-[#111318]/45 truncate max-w-[420px]">{s.content}</div></td><td className="vl-td text-xs">{s.type}</td><td className="vl-td"><span className="text-[10px] px-2 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">{s.status}</span></td><td className="vl-td text-xs text-[#111318]/45">{new Date(s.createdAt).toLocaleString()}</td></tr>))}
              {queue.length===0 && <tr><td className="vl-td text-[#111318]/45" colSpan={4}>{t("queue.emptyTriage")}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
