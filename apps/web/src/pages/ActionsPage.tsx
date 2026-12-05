import { useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post, patch } from "../services/api";
import { Check, X, UserPlus, Play, CheckCircle2, Search, SlidersHorizontal, ClipboardCheck, Clock3, CheckCircle, ArrowUpRight } from "lucide-react";
import { useI18n } from "../i18n/useI18n";
import type { ActionItem } from "../types";

export default function ActionsPage() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["actions"], queryFn: () => get<{ actions: ActionItem[] }>("/actions"), refetchInterval: 5000 });
  const actions = data?.actions || [];
  const pending = actions.filter((a) => a.status === "PENDING_APPROVAL").length;
  const approved = actions.filter((a) => a.status === "APPROVED").length;
  const dueSoon = actions.filter((a) => ["ASSIGNED", "IN_PROGRESS"].includes(a.status)).length;
  async function act(path: string, body?: Record<string, unknown>) { await post(path, body); qc.invalidateQueries({ queryKey: ["actions"] }); qc.invalidateQueries({ queryKey: ["twins"] }); }
  async function setStatus(id: string, status: string) { await patch(`/actions/${id}/status`, { status }); qc.invalidateQueries({ queryKey: ["actions"] }); }
  if (isLoading) return <div className="text-[#111318]/45">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">{(error as Error).message}</div>;
  const pt = t("common.open") === "Abrir";
  const cards = [[ClipboardCheck, pending, t("queue.pendingApprovals"), "blue"], [CheckCircle, approved, t("actions.approve"), "green"], [Clock3, dueSoon, pt ? "Em andamento" : "In progress", "orange"], [ArrowUpRight, actions.length, pt ? "Total de ações" : "Total actions", "purple"]] as const;

  return (
    <div className="vl-approval-shell">
      <div className="vl-approval-heading">
        <div><div className="vl-kicker">{t("actions.kicker")}</div><h1 className="mt-3 vl-app-title">{t("actions.title")}</h1><p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#111318]/50">{t("actions.desc")}</p></div>
        <div className="vl-approval-search"><Search size={15} /> {pt ? "Pesquisar aprovações..." : "Search approvals..."}</div>
      </div>
      <div className="vl-approval-kpis">{cards.map(([Icon, value, label, tone]) => <div className={`vl-approval-kpi ${tone}`} key={label}><span><Icon size={17} /></span><strong>{value}</strong><b>{label}</b><small>{pt ? "Dados do fluxo atual" : "Current workflow data"}</small></div>)}</div>
      <div className="vl-approval-tabs"><button className="active">{pt ? "Aprovações" : "Approvals"}</button><button>{t("queue.triage")}</button><button>{t("nav.audit")}</button><button className="ml-auto"><SlidersHorizontal size={14} /> {pt ? "Filtrar" : "Filter"}</button></div>
      <div className="vl-approval-table">
        <div className="vl-approval-table-head"><span>✓</span><span>{pt ? "Ação / pedido" : "Action / request"}</span><span>{pt ? "Tipo" : "Type"}</span><span>{t("dash.table.status")}</span><span>{t("dash.table.created")}</span><span /></div>
        {actions.map((a) => (
          <div key={a.id} className="vl-approval-row">
            <span className={`vl-approval-check ${a.status === "PENDING_APPROVAL" ? "pending" : ""}`}>{a.status === "PENDING_APPROVAL" ? "" : "✓"}</span>
            <div className="min-w-0"><strong className="truncate">{a.title}</strong><small className="truncate">{a.twin?.name || "VITALINK AI"} · {a.priority}</small></div>
            <span className="vl-approval-type">{a.targetOrganizationType || "OPERATIONS"}</span>
            <span className={`vl-command-badge ${a.status === "PENDING_APPROVAL" ? "orange" : a.status === "REJECTED" ? "red" : "blue"}`}>{a.status.replace(/_/g, " ")}</span>
            <time>{a.createdAt ? new Date(a.createdAt).toLocaleDateString() : "—"}</time>
            <div className="flex gap-2 justify-end">
              {a.status === "PENDING_APPROVAL" && <><button aria-label={`${t("actions.approve")} ${a.title}`} onClick={() => act(`/actions/${a.id}/approve`, { approved: true })} className="vl-approval-approve"><Check size={14} /> {t("actions.approve")}</button><button aria-label={`${t("actions.reject")} ${a.title}`} onClick={() => act(`/actions/${a.id}/approve`, { approved: false, notes: "Rejected by operator" })} className="vl-approval-reject"><X size={14} /></button></>}
              {a.status === "APPROVED" && <button aria-label={`${t("actions.assign")} ${a.title}`} onClick={() => act(`/actions/${a.id}/assign`, { assignee: "dispatch-team" })} className="vl-approval-assign"><UserPlus size={14} /></button>}
              {a.status === "ASSIGNED" && <button aria-label={`${t("actions.start")} ${a.title}`} onClick={() => setStatus(a.id, "IN_PROGRESS")} className="vl-approval-assign"><Play size={14} /></button>}
              {a.status === "IN_PROGRESS" && <button aria-label={`${t("actions.complete")} ${a.title}`} onClick={() => setStatus(a.id, "COMPLETED")} className="vl-approval-assign"><CheckCircle2 size={14} /></button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
