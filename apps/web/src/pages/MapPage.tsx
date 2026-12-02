import { useQuery } from "@tanstack/react-query";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { get } from "../services/api";
import { Link } from "react-router-dom";
import { useI18n } from "../i18n/useI18n";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export default function MapPage() {
  const { t } = useI18n();
  const { data, isLoading } = useQuery({ queryKey: ["twins"], queryFn: () => get<any>("/twins"), refetchInterval: 5000 });
  const twins = (data?.twins || []).filter((tw: any) => tw.latitude && tw.longitude);
  const center: [number, number] = twins.length ? [twins[0].latitude, twins[0].longitude] : [-8.8383, 13.2344];

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("map.kicker")}</div>
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("map.title")}</h1>
        <p className="text-slate-500 text-sm mt-1">{t("map.desc")}</p>
      </div>
      <div className="vl-card p-2 h-[72vh]">
        {isLoading ? <div className="p-4 text-slate-500">{t("map.loading")}</div> : (
          <MapContainer center={center} zoom={12} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
            {twins.map((tw: any) => (
              <Marker key={tw.id} position={[tw.latitude, tw.longitude]}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-semibold text-slate-900">{tw.name}</div>
                    <div className="text-slate-600">{tw.type.replace(/_/g," ")} · {tw.severity}</div>
                    <Link to={`/app/twins/${tw.id}`} className="text-blue-700 font-medium">{t("map.open")}</Link>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>
    </div>
  );
}
