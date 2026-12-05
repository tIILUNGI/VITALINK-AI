import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useI18n } from "../i18n/useI18n";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({ click(e) { onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

interface Props { lat?: string; lng?: string; label?: string; onChange: (v: { lat: string; lng: string; label: string }) => void; }

export default function LocationPicker({ lat, lng, label, onChange }: Props) {
  const { t } = useI18n();
  const [localLabel, setLocalLabel] = useState(label || "");
  const center: [number, number] = lat && lng ? [Number(lat), Number(lng)] : [-8.8383, 13.2344];
  const hasPoint = lat && lng && !isNaN(Number(lat)) && !isNaN(Number(lng));
  useEffect(() => { setLocalLabel(label || ""); }, [label]);
  function pick(la: number, ln: number) { onChange({ lat: la.toFixed(6), lng: ln.toFixed(6), label: localLabel }); }

  return (
    <div className="space-y-3">
      <div className="h-64 rounded-xl overflow-hidden border border-[#111318]/10">
        <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }} aria-label={t("location.map")}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
          <ClickHandler onPick={pick} />
          {hasPoint && <Marker position={[Number(lat), Number(lng)]} />}
        </MapContainer>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor="location-lat" className="vl-label">{t("intake.lat")}</label><input id="location-lat" name="latitude" inputMode="decimal" className="vl-input" value={lat || ""} onChange={e => onChange({ lat: e.target.value, lng: lng || "", label: localLabel })} /></div>
        <div><label htmlFor="location-lng" className="vl-label">{t("intake.lng")}</label><input id="location-lng" name="longitude" inputMode="decimal" className="vl-input" value={lng || ""} onChange={e => onChange({ lat: lat || "", lng: e.target.value, label: localLabel })} /></div>
      </div>
      <div><label htmlFor="location-label" className="vl-label">{t("location.label")}</label><input id="location-label" name="locationLabel" className="vl-input" value={localLabel} onChange={e => { setLocalLabel(e.target.value); onChange({ lat: lat || "", lng: lng || "", label: e.target.value }); }} /></div>
      <p className="text-xs text-[#111318]/45">{t("location.pick")}</p>
    </div>
  );
}
