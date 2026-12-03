import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { get } from "../services/api";
import { MapPin, Clock, Activity } from "lucide-react";
import { useI18n } from "../i18n/useI18n";

const sevTone: Record<string,string> = { LOW:"bg-emerald-50 text-emerald-700 border-emerald-200", MEDIUM:"bg-amber-50 text-amber-700 border-amber-200", HIGH:"bg-orange-50 text-orange-700 border-orange-200", CRITICAL:"bg-red-50 text-red-700 border-red-200" };

export default function TwinsPage() {
  const { t } = useI18n();
  const { data, isLoading, error } = useQuery({ queryKey: ["twins"], queryFn: () => get<any>("/twins"), refetchInterval: 5000 });
  if (isLoading) return <div className="text-[#111318]/45">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-xl p-4">{(error as Error).message}</div>;
  return (
    <div className="space-y-6">
      <div>
        <div className="vl-kicker">{t("twins.kicker")}</div>
        <h1 className="mt-3 vl-app-title">{t("twins.title")}</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#111318]/50">{t("twins.desc")}</p>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.twins.map((twin: any) => (
          <Link key={twin.id} to={`/app/twins/${twin.id}`} className="vl-card p-5 hover:border-blue-300 hover:shadow-md transition group">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="font-semibold text-[#111318] group-hover:text-[#1d6bff]">{twin.name}</div>
                <div className="text-xs text-[#111318]/45 mt-0.5">{twin.type.replace(/_/g," ")} · {twin.status}</div>
              </div>
              <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${sevTone[twin.severity] || "bg-[#111318]/[0.05] text-[#111318]/70"}`}>{twin.severity}</span>
            </div>
            <p className="text-sm text-[#111318]/60 line-clamp-3 mb-4">{twin.description}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#111318]/45 pt-3 border-t border-[#111318]/[0.06]">
              <span className="flex items-center gap-1"><MapPin size={13}/> {twin.locationLabel || t("twins.noLoc")}</span>
              <span className="flex items-center gap-1"><Clock size={13}/> {twin._count?.events || 0} {t("twins.events")}</span>
              <span className="flex items-center gap-1"><Activity size={13}/> {twin._count?.actions || 0} {t("twins.actions")}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
