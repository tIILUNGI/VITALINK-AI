import { useQuery } from "@tanstack/react-query";
import { get } from "../services/api";
import { useI18n } from "../i18n/useI18n";

const statusTone: Record<string,string> = {
  RECEIVED:"bg-[#111318]/[0.05] text-[#111318]/70", ANALYZING:"bg-blue-50 text-[#1d6bff]", NEEDS_VERIFICATION:"bg-amber-50 text-amber-700",
  PENDING_APPROVAL:"bg-orange-50 text-orange-700", APPROVED:"bg-emerald-50 text-emerald-700", IN_PROGRESS:"bg-indigo-50 text-indigo-700",
  RESOLVED:"bg-green-50 text-green-700", REJECTED:"bg-red-50 text-red-700", CLOSED:"bg-[#111318]/[0.05] text-[#111318]/60"
};

export default function SubmissionsPage() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({ queryKey: ["submissions"], queryFn: () => get<any>("/submissions"), refetchInterval: 5000 });
  if (isLoading) return <div className="text-[#111318]/45">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">{(error as Error).message}</div>;
  return (
    <div className="space-y-6">
      <div>
        <div className="vl-kicker">{t("sub.kicker")}</div>
        <h1 className="mt-3 vl-app-title">{t("sub.title")}</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#111318]/50">{t("sub.desc")}</p>
      </div>
      <div className="vl-card overflow-hidden">
        <table className="vl-table">
          <thead><tr><th className="vl-th">{t("sub.col.sub")}</th><th className="vl-th">{t("sub.col.type")}</th><th className="vl-th">{t("sub.col.status")}</th><th className="vl-th">{t("sub.col.incident")}</th><th className="vl-th">{t("sub.col.created")}</th></tr></thead>
          <tbody>
            {data.submissions.map((s: any) => (
              <tr key={s.id} className="hover:bg-[#f7f6f1]/60">
                <td className="vl-td"><div className="font-medium text-[#111318]">{s.title || s.id.slice(0,8)}</div><div className="text-[#111318]/45 text-xs truncate max-w-[420px] mt-0.5">{s.content}</div></td>
                <td className="vl-td"><span className="text-xs font-medium text-[#111318]/60">{s.type}</span></td>
                <td className="vl-td"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusTone[s.status] || "bg-[#111318]/[0.05] text-[#111318]/70"}`}>{s.status.replace(/_/g," ")}</span></td>
                <td className="vl-td text-xs text-[#111318]/60">{s.incident?.type?.replace(/_/g," ") || "N/D"}</td>
                <td className="vl-td text-xs text-[#111318]/45 whitespace-nowrap">{new Date(s.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
