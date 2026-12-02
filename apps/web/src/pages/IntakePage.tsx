import { useState } from "react";
import { post } from "../services/api";
import { Send } from "lucide-react";
import { useI18n } from "../i18n/useI18n";
import AudioRecorder from "../components/AudioRecorder";
import LocationPicker from "../components/LocationPicker";

export default function IntakePage() {
  const { t } = useI18n();
  const SCENARIOS = {
    medical: { type: "VOICE", title: "Relato de voz - acidente rodoviário", content: "Há um acidente na Avenida da Independência, perto do cruzamento principal. Uma mota bateu num carro. O condutor da mota está no chão, parece ferido na perna, mas está a falar. Precisamos de ambulância rápido.", lat: "-8.8383", lng: "13.2344", label: "Avenida da Independência, Luanda" },
    flood: { type: "REPORT", title: "Relato comunitário - inundação", content: "Chuva forte desde a madrugada. A rua principal do bairro Sambizanga está alagada e a água está a entrar nas casas. Alguns carros ficaram presos.", lat: "-8.9170", lng: "13.1870", label: "Bairro Sambizanga, Luanda" },
    social: { type: "DOCUMENT", title: "Pedido de assistência social", content: "Sou pai de três filhos e perdi o emprego há dois meses. Preciso de apoio alimentar e ajuda com renda. Tenho bilhete de identidade, mas não tenho comprovativo de residência atualizado.", lat: "-8.8147", lng: "13.2302", label: "Maianga, Luanda" }
  } as const;
  const [type, setType] = useState("TEXT");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [label, setLabel] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function loadScenario(key: keyof typeof SCENARIOS) {
    const s = SCENARIOS[key];
    setType(s.type); setTitle(s.title); setContent(s.content); setLat(s.lat); setLng(s.lng); setLabel(s.label);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError(""); setResult(null);
    try {
      const fd = new FormData();
      const payload: any = { type, title, content, source: "web-intake" };
      if (lat && lng) payload.location = { lat: Number(lat), lng: Number(lng), label };
      fd.append("data", JSON.stringify(payload));
      files.forEach(f => fd.append("files", f));
      if (audioFile) fd.append("files", audioFile);
      const res = await post<any>("/submissions", fd);
      setResult(res.submission);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  const showAudio = type === "VOICE";
  const showImage = type === "IMAGE";
  const showDoc = type === "DOCUMENT";
  const showMapPrimary = type === "LOCATION";

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.2em] text-blue-700 font-semibold mb-1">{t("intake.kicker")}</div>
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("intake.title")}</h1>
        <p className="text-slate-500 text-sm mt-1">{t("intake.desc")}</p>
      </div>

      <div className="vl-card p-4 flex flex-wrap gap-2 items-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 mr-2">{t("intake.demo")}</span>
        <button onClick={() => loadScenario("medical")} className="px-3 py-1.5 rounded-md bg-red-50 text-red-700 border border-red-200 text-sm hover:bg-red-100">{t("intake.medical")}</button>
        <button onClick={() => loadScenario("flood")} className="px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 text-sm hover:bg-blue-100">{t("intake.flood")}</button>
        <button onClick={() => loadScenario("social")} className="px-3 py-1.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-sm hover:bg-amber-100">{t("intake.social")}</button>
      </div>

      <form onSubmit={submit} className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="vl-card p-5 space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div><label className="vl-label">{t("intake.type")}</label><select className="vl-input" value={type} onChange={e => setType(e.target.value)}>{["TEXT","VOICE","IMAGE","DOCUMENT","LOCATION","NEWS","WEATHER","REPORT","MIXED"].map(x => <option key={x}>{x}</option>)}</select></div>
              <div><label className="vl-label">{t("intake.titleField")}</label><input className="vl-input" value={title} onChange={e => setTitle(e.target.value)} /></div>
            </div>

            {showAudio && <div className="p-4 bg-slate-50 border border-slate-200 rounded-md"><AudioRecorder label="Áudio / Audio" onAudio={setAudioFile} /></div>}
            {showImage && <div><label className="vl-label">Imagem / Image</label><input type="file" accept="image/*" multiple className="w-full text-sm" onChange={e => setFiles(Array.from(e.target.files||[]))} />{files.length>0 && <div className="mt-2 grid grid-cols-3 gap-2">{files.map((f,i)=>f.type.startsWith("image/")?<img key={i} src={URL.createObjectURL(f)} alt="" className="h-24 w-full object-cover rounded border"/>:null)}</div>}</div>}
            {showDoc && <div><label className="vl-label">Documento / Document</label><input type="file" accept=".pdf,.doc,.docx,.txt,image/*" multiple className="w-full text-sm" onChange={e => setFiles(Array.from(e.target.files||[]))} /></div>}
            {!showAudio && !showImage && !showDoc && !showMapPrimary && <div><label className="vl-label">{t("intake.attach")}</label><input type="file" multiple className="w-full text-sm text-slate-600" onChange={e => setFiles(Array.from(e.target.files||[]))} /></div>}

            <div><label className="vl-label">{t("intake.content")}</label><textarea className="vl-input min-h-[140px]" value={content} onChange={e => setContent(e.target.value)} placeholder={t("intake.content.ph")} /></div>

            {showMapPrimary && <div><label className="vl-label">{t("intake.location")}</label><LocationPicker lat={lat} lng={lng} label={label} onChange={(v)=>{setLat(v.lat);setLng(v.lng);setLabel(v.label);}} /></div>}
          </div>

          {!showMapPrimary && (
            <div className="vl-card p-5">
              <label className="vl-label mb-2">{t("intake.location")}</label>
              <LocationPicker lat={lat} lng={lng} label={label} onChange={(v)=>{setLat(v.lat);setLng(v.lng);setLabel(v.label);}} />
            </div>
          )}
        </div>

        <div className="vl-card p-5 space-y-4 h-fit">
          <div className="font-semibold text-[#0b2a4a]">Resumo / Summary</div>
          <div className="text-sm text-slate-600 space-y-1"><div>Tipo: {type}</div><div>Anexos: {files.length + (audioFile?1:0)}</div><div>Local: {lat&&lng?`${lat}, ${lng}`:"—"}</div></div>
          {error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div>}
          <button disabled={loading} className="vl-btn-primary w-full"><Send size={16} className="mr-2" />{loading ? t("intake.processing") : t("intake.submit")}</button>
          {result && (
            <div className="text-sm bg-emerald-50 border border-emerald-200 rounded-md p-3 text-emerald-900">
              <div className="font-semibold">{t("intake.created")}</div>
              <div className="text-xs mt-1 text-emerald-800">ID: {result.id}</div>
              <div className="text-xs text-emerald-800">Status: {result.status}</div>
              <div className="text-xs text-emerald-700 mt-2">{t("intake.created.note")}</div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
