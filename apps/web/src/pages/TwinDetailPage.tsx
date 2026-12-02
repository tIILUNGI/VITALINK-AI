import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { get } from "../services/api";
import { useI18n } from "../i18n/useI18n";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const sevTone: Record<string,string> = { LOW:"bg-emerald-50 text-emerald-700", MEDIUM:"bg-amber-50 text-amber-700", HIGH:"bg-orange-50 text-orange-700", CRITICAL:"bg-red-50 text-red-700" };

export default function TwinDetailPage() {
  const { t } = useI18n();
  const { id } = useParams();
  const { data, isLoading, error } = useQuery({ queryKey: ["twin", id], queryFn: () => get<any>(`/twins/${id}`), refetchInterval: 5000 });
  const { data: evData } = useQuery({ queryKey: ["twin-events", id], queryFn: () => get<any>(`/twins/${id}/events`), refetchInterval: 5000 });
  if (isLoading) return <div className="text-slate-500">{t("common.loading")}</div>;
  if (error) return <div className="text-red-600 bg-red-50 border border-red-200 rounded-md p-4">{(error as Error).message}</div>;
  const twin = data.twin;
  const events = evData?.events || [];
  const state = twin.currentState || {};
  const assessment = twin.assessments?.[0];

  return (
    <div className="space-y-6">
      <div className="vl-card p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("twin.kicker")}</div>
            <h1 className="text-2xl font-bold text-[#0b2a4a]">{twin.name}</h1>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="px-2 py-1 rounded bg-slate-100 text-slate-700 font-medium">{twin.type.replace(/_/g," ")}</span>
              <span className="px-2 py-1 rounded bg-blue-50 text-blue-700 font-medium">{twin.status}</span>
              <span className={`px-2 py-1 rounded font-medium ${sevTone[twin.severity] || "bg-slate-100"}`}>{twin.severity}</span>
            </div>
            <p className="text-slate-600 mt-3 max-w-3xl">{twin.description}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-md p-4 min-w-[280px] text-sm space-y-2">
            <div className="flex justify-between"><span className="text-slate-500">{t("twin.urgency")}</span><span className="font-semibold text-[#0b2a4a]">{state.urgencyScore ?? "-"}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">{t("twin.confidence")}</span><span className="font-semibold text-[#0b2a4a]">{state.confidence ?? assessment?.confidence ?? "-"}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500">{t("twin.location")}</span><span className="font-medium text-slate-700 text-right">{twin.locationLabel || (twin.latitude ? `${twin.latitude}, ${twin.longitude}` : "-")}</span></div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.state")}</h2></div>
          <div className="p-5">
            <pre className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md p-3 overflow-auto max-h-64">{JSON.stringify(state, null, 2)}</pre>
            {state.missingInformation?.length > 0 && <div className="mt-4"><div className="text-amber-700 text-sm font-semibold mb-1">{t("twin.missing")}</div><ul className="text-sm text-slate-600 list-disc ml-5 space-y-1">{state.missingInformation.map((m: string, i: number) => <li key={i}>{m}</li>)}</ul></div>}
            {state.contradictions?.length > 0 && <div className="mt-4"><div className="text-red-700 text-sm font-semibold mb-1">{t("twin.contra")}</div><ul className="text-sm text-slate-600 list-disc ml-5 space-y-1">{state.contradictions.map((c: string, i: number) => <li key={i}>{c}</li>)}</ul></div>}
          </div>
        </div>
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.geo")}</h2></div>
          <div className="p-5">
            {twin.latitude && twin.longitude ? (
              <div className="h-72 rounded-md overflow-hidden border border-slate-200"><MapContainer center={[twin.latitude, twin.longitude]} zoom={13} style={{ height: "100%", width: "100%" }}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Marker position={[twin.latitude, twin.longitude]}><Popup>{twin.name}</Popup></Marker></MapContainer></div>
            ) : <div className="text-slate-500 text-sm">{t("twin.noGeo")}</div>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.evidence")}</h2></div>
          <div className="p-5 space-y-3 max-h-80 overflow-auto">
            {twin.evidences?.map((e: any) => (
              <div key={e.id} className="border border-slate-200 rounded-md p-3 bg-slate-50/50">
                <div className="flex justify-between gap-2"><span className="font-medium text-sm text-slate-900">{e.kind}</span><span className="text-[11px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">{e.provenance}</span></div>
                <div className="text-sm text-slate-600 mt-1">{e.summary}</div>
                <div className="text-xs text-slate-500 mt-2">{e.source} · conf {e.confidence ?? "-"}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.timeline")}</h2></div>
          <div className="p-5 space-y-3 max-h-80 overflow-auto">
            {events.map((ev: any) => (
              <div key={ev.id} className="border-l-2 border-blue-600 pl-3 py-1">
                <div className="font-medium text-sm text-slate-900">{ev.title}</div>
                <div className="text-xs text-slate-500 mt-0.5">{ev.eventType} · {ev.provenance} · {new Date(ev.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.assess")}</h2></div>
          <div className="p-5 space-y-3">
            {twin.assessments?.map((a: any) => (
              <div key={a.id} className="border border-slate-200 rounded-md p-3 bg-slate-50/50 text-sm">
                <div className="font-medium text-slate-900">Severity {a.severity} · Urgency {a.urgencyScore} · Impact {a.impactScore} · Confidence {a.confidence}</div>
                <div className="text-slate-600 mt-1">{a.rationale}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="vl-card">
          <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("twin.actions")}</h2></div>
          <div className="p-5 space-y-3">
            {twin.actions?.map((a: any) => (
              <div key={a.id} className="border border-slate-200 rounded-md p-3 bg-slate-50/50 text-sm">
                <div className="flex justify-between gap-2"><span className="font-medium text-slate-900">{a.title}</span><span className="text-xs px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">{a.status.replace(/_/g," ")}</span></div>
                <div className="text-slate-600 mt-1">{a.description}</div>
                <div className="text-xs text-slate-500 mt-2">{a.priority} · {a.targetOrganizationType || "—"} · Human approval: {String(a.requiresHumanApproval)}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
