import { useMemo, useState } from "react";
import type { Twin } from "../types";
import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup, ZoomControl } from "react-leaflet";
import L from "leaflet";
import { Activity, AlertTriangle, CloudRain, Layers3, LocateFixed, Radio, Send, ShieldAlert, Siren, Thermometer, Wind, X } from "lucide-react";
import { get } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import { useI18n } from "../i18n/useI18n";

const severityColors: Record<string, string> = {
  CRITICAL: "#ff4d5a",
  HIGH: "#ff9f43",
  MEDIUM: "#f5c542",
  LOW: "#42d392",
};

function markerIcon(severity: string, type: string) {
  const color = severityColors[severity] || severityColors.MEDIUM;
  const letter = type === "FLOOD" ? "≈" : type === "MEDICAL_EMERGENCY" ? "+" : "!";
  return L.divIcon({
    className: "vitalink-map-marker",
    html: `<span style="--marker-color:${color}">${letter}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
}

function timeSince(date: string | undefined, lang: string) {
  if (!date) return lang === "pt" ? "agora" : "now";
  const minutes = Math.max(1, Math.round((Date.now() - new Date(date).getTime()) / 60000));
  return lang === "pt" ? `há ${minutes} min` : `${minutes}m ago`;
}

export default function MapPage() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const [commandMode, setCommandMode] = useState<"normal" | "alert" | "evacuation">("alert");
  const [satellite, setSatellite] = useState(true);
  const { data, isLoading } = useQuery({ queryKey: ["twins"], queryFn: () => get<{ twins: Twin[] }>("/twins"), refetchInterval: 5000 });
  const twins = (data?.twins || []).filter((tw): tw is Twin & { latitude: number; longitude: number } => typeof tw.latitude === 'number' && Number.isFinite(tw.latitude) && typeof tw.longitude === 'number' && Number.isFinite(tw.longitude)) as Array<Twin & { latitude: number; longitude: number }>;
  const center: [number, number] = twins.length ? [Number(twins[0].latitude), Number(twins[0].longitude)] : [-8.8383, 13.2344];
  const critical = twins.filter((tw: Twin) => tw.severity === "CRITICAL").length;
  const high = twins.filter((tw: Twin) => tw.severity === "HIGH").length;
  const active = twins.filter((tw: Twin) => tw.status !== "RESOLVED" && tw.status !== "CLOSED").length;
  const labels = lang === "pt"
    ? { command: "Comando Unificado", active: "Incidentes ativos", layers: "Camadas", live: "AO VIVO", weather: "Meteorologia e risco", responders: "Equipas de resposta", ai: "Recomendações de IA", dispatch: "Despachar recurso mais próximo", rainfall: "Precipitação", flood: "Risco de cheia", wind: "Rajada de vento", heat: "Índice de calor", landslide: "Deslizamento", storm: "Célula de tempestade", units: "unidades disponíveis", deploying: "em operação", alert: "Alerta operacional" }
    : { command: "Unified Command", active: "Active incidents", layers: "Layers", live: "LIVE", weather: "Weather & hazard intelligence", responders: "Response teams", ai: "AI recommendations", dispatch: "Dispatch nearest resource", rainfall: "Rainfall", flood: "Flood risk", wind: "Wind gust", heat: "Heat index", landslide: "Landslide", storm: "Storm cell", units: "units available", deploying: "deployed", alert: "Operational alert" };

  const incidentCards = useMemo(() => {
    const filtered = commandMode === "alert"
      ? twins.filter((tw: Twin) => ["CRITICAL", "HIGH"].includes(tw.severity))
      : commandMode === "evacuation"
        ? twins.filter((tw: Twin) => ["FLOOD", "WEATHER_ALERT"].includes(tw.type))
        : twins;
    return filtered.slice(0, 6);
  }, [twins, commandMode]);
  const responderRows = [
    { name: lang === "pt" ? "Ambulância Alfa" : "Ambulance Alpha", state: lang === "pt" ? "disponível" : "available", tone: "green", icon: "A" },
    { name: lang === "pt" ? "Proteção Civil Bravo" : "Civil Protection Bravo", state: labels.deploying, tone: "blue", icon: "P" },
    { name: lang === "pt" ? "Polícia de trânsito 01" : "Traffic Police 01", state: lang === "pt" ? "em operação" : "on scene", tone: "orange", icon: "T" },
  ];

  return (
    <section className="vl-command-shell">
      <div className="vl-command-topbar">
        <div className="flex items-center gap-3 min-w-0">
          <div className="vl-command-signal"><Activity size={15} /></div>
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-white/45">VITALINK AI</div>
            <div className="text-sm font-semibold text-white">{labels.command}</div>
          </div>
        </div>
        <div className="vl-command-search hidden md:flex">{lang === "pt" ? "Pesquisar alertas, locais, equipas..." : "Search alerts, locations, responders..."}</div>
        <div className="flex items-center gap-2">
          <span className="vl-command-status"><span />{t("header.online")}</span>
          <button aria-label={labels.layers} className="vl-command-icon"><LocateFixed size={15} /></button>
        </div>
      </div>

      <div className="vl-command-toolbar">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[13px] font-semibold text-white whitespace-nowrap">{labels.command}</span>
          <button onClick={() => setCommandMode("normal")} className={`vl-command-tab ${commandMode === "normal" ? "active" : ""}`}>{lang === "pt" ? "Normal" : "Normal"}</button>
          <button onClick={() => setCommandMode("alert")} className={`vl-command-tab ${commandMode === "alert" ? "active" : ""}`}>{labels.alert}</button>
          <button onClick={() => setCommandMode("evacuation")} className={`vl-command-tab ${commandMode === "evacuation" ? "active" : ""}`}>{lang === "pt" ? "Evacuação" : "Evacuation"}</button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate("/app/intake")} className="vl-command-action hidden sm:inline-flex"><Radio size={14} /> {lang === "pt" ? "Adicionar incidente" : "Add incident"}</button>
          <button onClick={() => navigate("/app/actions")} className="vl-command-action hidden sm:inline-flex"><Siren size={14} /> {lang === "pt" ? "Enviar alerta" : "Send alert"}</button>
          <span className="text-[11px] text-white/45 tabular-nums">{new Date().toLocaleTimeString(lang === "pt" ? "pt-PT" : "en-US", { hour: "2-digit", minute: "2-digit" })}</span>
        </div>
      </div>

      <div className="vl-command-grid">
        <aside className="vl-command-incidents">
          <div className="vl-command-panel-title"><span><AlertTriangle size={14} className="text-[#ff5663]" /> {labels.active}</span><b>{active}</b></div>
          <div className="space-y-2 p-2.5">
            {isLoading && <div className="p-4 text-xs text-white/55">{t("map.loading")}</div>}
            {!isLoading && incidentCards.map((tw: Twin) => (
              <Link to={`/app/twins/${tw.id}`} key={tw.id} className="vl-incident-card">
                <div className="flex items-start gap-2.5">
                  <span className="vl-incident-glyph" style={{ backgroundColor: severityColors[tw.severity] || "#f5c542" }}>{tw.type === "FLOOD" ? "≈" : tw.type === "MEDICAL_EMERGENCY" ? "+" : "!"}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2"><strong>{tw.type.replaceAll("_", " ")}</strong><time>{timeSince(tw.createdAt, lang)}</time></div>
                    <div className="truncate text-[11px] text-white/48">{tw.locationLabel || tw.name}</div>
                    <div className="mt-2 flex items-center justify-between gap-2"><span className={`vl-command-badge ${tw.severity === "CRITICAL" ? "red" : tw.severity === "HIGH" ? "orange" : "blue"}`}>{tw.status || "ACTIVE"}</span><span className="text-[10px] text-white/38">{tw._count?.actions || 0} {labels.units}</span></div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </aside>

        <div className="vl-command-map-wrap">
          <div className="vl-map-overlay-top">
            <span className="vl-live-chip"><span /> {labels.live}</span>
            <button onClick={() => setSatellite((value) => !value)} className="vl-map-layer-btn"><Layers3 size={14} /> {satellite ? labels.layers : (lang === "pt" ? "Mapa base" : "Base map")}</button>
          </div>
          <MapContainer center={center} zoom={12} zoomControl={false} className="vl-command-map">
            <TileLayer url={satellite ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"} attribution={satellite ? "Tiles &copy; Esri" : "&copy; OpenStreetMap contributors"} />
            <ZoomControl position="topright" />
            {twins.map((tw) => (
              <Marker key={tw.id} position={[Number(tw.latitude), Number(tw.longitude)]} icon={markerIcon(tw.severity, tw.type)}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold text-[#111318]">{tw.name}</div>
                    <div className="text-[#111318]/60">{tw.type.replace(/_/g, " ")} · {tw.severity}</div>
                    <Link to={`/app/twins/${tw.id}`} className="text-[#1557cc] font-medium">{t("map.open")}</Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
          <div className="vl-map-legend"><span className="text-white/45">{critical} {lang === "pt" ? "críticos" : "critical"}</span><i className="red" /><span className="text-white/45">{high} {lang === "pt" ? "altos" : "high"}</span><i className="orange" /></div>
        </div>

        <aside className="vl-command-right">
          <div className="vl-command-right-section">
            <div className="vl-command-panel-title"><span><CloudRain size={14} className="text-[#5ea2ff]" /> {labels.weather}</span></div>
            <div className="grid grid-cols-2 gap-2 p-3">
              {[
                [CloudRain, labels.rainfall, "12.5 mm/h", "blue"],
                [ShieldAlert, labels.flood, `Level ${critical ? 2 : 1}`, "red"],
                [Wind, labels.wind, "45 km/h", "slate"],
                [Thermometer, labels.heat, "34°C", "yellow"],
                [AlertTriangle, labels.landslide, "Moderate", "yellow"],
                [CloudRain, labels.storm, "15 km", "slate"],
              ].map(([Icon, name, value, tone]: any) => <div key={name} className={`vl-intel-card ${tone}`}><Icon size={14} /><span>{name}</span><strong>{value}</strong><small>{lang === "pt" ? "atualizado agora" : "updated now"}</small></div>)}
            </div>
          </div>
          <div className="vl-command-right-section">
            <div className="vl-command-panel-title"><span><Radio size={14} className="text-[#42d392]" /> {labels.responders}</span><b className="text-[#42d392]">{responderRows.length} {labels.units}</b></div>
            <div className="p-3 space-y-2">
              {responderRows.map((row) => <div key={row.name} className="vl-responder-row"><span className={`vl-responder-avatar ${row.tone}`}>{row.icon}</span><span className="flex-1 min-w-0 truncate">{row.name}</span><em className={row.tone}>{row.state}</em></div>)}
              <button onClick={() => navigate("/app/actions")} className="vl-dispatch-btn"><Send size={14} /> {labels.dispatch}</button>
            </div>
          </div>
          <div className="vl-command-right-section">
            <div className="vl-command-panel-title"><span><ShieldAlert size={14} className="text-[#c18cff]" /> {labels.ai}</span><button aria-label={lang === "pt" ? "Fechar recomendações" : "Close recommendations"}><X size={14} /></button></div>
            <div className="p-3 space-y-2">
              <Link to="/app/actions" className="vl-ai-recommendation">{lang === "pt" ? "Recomenda-se verificar os incidentes críticos na área de Luanda." : "Review critical incidents in the Luanda area is recommended."}<span>› {lang === "pt" ? "Abrir alerta" : "Issue alert"}</span></Link>
              <Link to="/app/actions" className="vl-ai-recommendation">{lang === "pt" ? "Despachar a equipa mais próxima para o incidente prioritário." : "Dispatch the nearest team to the priority incident."}<span>› {lang === "pt" ? "Ver ação" : "View action"}</span></Link>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
