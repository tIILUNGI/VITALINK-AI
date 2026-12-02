import { useQuery } from "@tanstack/react-query";
import { get } from "../services/api";
import { useI18n } from "../i18n/useI18n";

const statusTone: Record<string,string> = {
  RECEIVED:"bg-slate-100 text-slate-700", ANALYZING:"bg-blue-50 text-blue-700", NEEDS_VERIFICATION:"bg-amber-50 text-amber-700",
  PENDING_APPROVAL:"bg-orange-50 text-orange-700", APPROVED:"bg-emerald-50 text-emerald-700", IN_PROGRESS:"bg-indigo-50 text-indigo-700",
  RESOLVED:"bg-green-50 text-green-700", REJECTED:"bg-red-50 text-red-700", CLOSED:"bg-slate-100 text-slate-600"
};

export default function SubmissionsPage() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({ queryKey: ["submissions"], queryFn: () => get<any>("/submissions"), refetchInterval: 5000 });
  if (isLoading) return <div className="text-slate-500">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-md p-4">{(error as Error).message}</div>;
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("sub.kicker")}</div>
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("sub.title")}</h1>
        <p className="text-slate-500 text-sm mt-1">{t("sub.desc")}</p>
      </div>
      <div className="vl-card overflow-hidden">
        <table className="vl-table">
          <thead><tr><th className="vl-th">{t("sub.col.sub")}</th><th className="vl-th">{t("sub.col.type")}</th><th className="vl-th">{t("sub.col.status")}</th><th className="vl-th">{t("sub.col.incident")}</th><th className="vl-th">{t("sub.col.created")}</th></tr></thead>
          <tbody>
            {data.submissions.map((s: any) => (
              <tr key={s.id} className="hover:bg-slate-50/70">
                <td className="vl-td"><div className="font-medium text-slate-900">{s.title || s.id.slice(0,8)}</div><div className="text-slate-500 text-xs truncate max-w-[420px] mt-0.5">{s.content}</div></td>
                <td className="vl-td"><span className="text-xs font-medium text-slate-600">{s.type}</span></td>
                <td className="vl-td"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusTone[s.status] || "bg-slate-100 text-slate-700"}`}>{s.status.replace(/_/g," ")}</span></td>
                <td className="vl-td text-xs text-slate-600">{s.incident?.type?.replace(/_/g," ") || "—"}</td>
                <td className="vl-td text-xs text-slate-500 whitespace-nowrap">{new Date(s.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
