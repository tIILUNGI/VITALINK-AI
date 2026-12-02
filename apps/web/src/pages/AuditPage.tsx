import { useQuery } from "@tanstack/react-query";
import { get } from "../services/api";
import { useI18n } from "../i18n/useI18n";

export default function AuditPage() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({ queryKey: ["audit"], queryFn: () => get<any>("/audit-logs") });
  if (isLoading) return <div className="text-slate-500">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-md p-4">{(error as Error).message}</div>;
  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("audit.kicker")}</div>
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("audit.title")}</h1>
        <p className="text-slate-500 text-sm mt-1">{t("audit.desc")}</p>
      </div>
      <div className="vl-card overflow-hidden">
        <table className="vl-table">
          <thead><tr><th className="vl-th">{t("audit.time")}</th><th className="vl-th">{t("audit.user")}</th><th className="vl-th">{t("audit.action")}</th><th className="vl-th">{t("audit.entity")}</th><th className="vl-th">{t("audit.details")}</th></tr></thead>
          <tbody>
            {data.logs.map((l: any) => (
              <tr key={l.id} className="hover:bg-slate-50/70 align-top">
                <td className="vl-td text-xs text-slate-500 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="vl-td text-sm">{l.user?.name || "system"}</td>
                <td className="vl-td"><span className="text-xs font-medium px-2 py-1 rounded bg-slate-100 text-slate-700">{l.action}</span></td>
                <td className="vl-td text-xs text-slate-600">{l.entity}{l.entityId ? ` · ${l.entityId.slice(0,8)}` : ""}</td>
                <td className="vl-td text-xs text-slate-500 max-w-[420px] truncate">{JSON.stringify(l.details)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
