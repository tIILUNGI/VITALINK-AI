import { useQuery, useQueryClient } from "@tanstack/react-query";
import { get, post, patch } from "../services/api";
import { Check, X, UserPlus, Play, CheckCircle2 } from "lucide-react";
import { useI18n } from "../i18n/useI18n";

const statusTone: Record<string,string> = {
  PENDING_APPROVAL:"bg-amber-50 text-amber-700", APPROVED:"bg-blue-50 text-blue-700", ASSIGNED:"bg-indigo-50 text-indigo-700",
  IN_PROGRESS:"bg-orange-50 text-orange-700", COMPLETED:"bg-emerald-50 text-emerald-700", REJECTED:"bg-red-50 text-red-700"
};

export default function ActionsPage() {
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery({ queryKey: ["actions"], queryFn: () => get<any>("/actions"), refetchInterval: 5000 });
  async function act(path: string, body?: any) { await post(path, body); qc.invalidateQueries({ queryKey: ["actions"] }); qc.invalidateQueries({ queryKey: ["twins"] }); }
  async function setStatus(id: string, status: string) { await patch(`/actions/${id}/status`, { status }); qc.invalidateQueries({ queryKey: ["actions"] }); }

  if (isLoading) return <div className="text-slate-500">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-md p-4">{(error as Error).message}</div>;
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("actions.kicker")}</div>
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("actions.title")}</h1>
        <p className="text-slate-500 text-sm mt-1">{t("actions.desc")}</p>
      </div>
      <div className="space-y-3">
        {data.actions.map((a: any) => (
          <div key={a.id} className="vl-card p-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <div className="font-semibold text-[#0b2a4a]">{a.title}</div>
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${statusTone[a.status] || "bg-slate-100 text-slate-700"}`}>{a.status.replace(/_/g," ")}</span>
                </div>
                <div className="text-sm text-slate-600">{a.description}</div>
                <div className="text-xs text-slate-500 mt-2">{a.priority} · {a.targetOrganizationType || "—"} · Twin: {a.twin?.name || "—"}</div>
              </div>
              <div className="flex gap-2 flex-wrap shrink-0">
                {a.status === "PENDING_APPROVAL" && <>
                  <button onClick={() => act(`/actions/${a.id}/approve`, { approved: true })} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-emerald-600 text-white text-sm hover:bg-emerald-700"><Check size={14}/> {t("actions.approve")}</button>
                  <button onClick={() => act(`/actions/${a.id}/approve`, { approved: false, notes: "Rejected by operator" })} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-white border border-red-200 text-red-700 text-sm hover:bg-red-50"><X size={14}/> {t("actions.reject")}</button>
                </>}
                {a.status === "APPROVED" && <button onClick={() => act(`/actions/${a.id}/assign`, { assignee: "dispatch-team", notes: "Assigned by operator" })} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-blue-600 text-white text-sm hover:bg-blue-700"><UserPlus size={14}/> {t("actions.assign")}</button>}
                {a.status === "ASSIGNED" && <button onClick={() => setStatus(a.id, "IN_PROGRESS")} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-amber-600 text-white text-sm hover:bg-amber-700"><Play size={14}/> {t("actions.start")}</button>}
                {a.status === "IN_PROGRESS" && <button onClick={() => setStatus(a.id, "COMPLETED")} className="inline-flex items-center gap-1 px-3 py-2 rounded-md bg-[#0b2a4a] text-white text-sm hover:bg-[#123a63]"><CheckCircle2 size={14}/> {t("actions.complete")}</button>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
