import { useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Send, CheckCircle2, ArrowLeft, FileText, Image as ImageIcon, FileAudio, MapPin, Type, Lock, Clock, Building2 } from "lucide-react";
import { post } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import AudioRecorder from "../components/AudioRecorder";
import LocationPicker from "../components/LocationPicker";

type ReportType = "TEXT" | "VOICE" | "IMAGE" | "DOCUMENT" | "LOCATION";

export default function PublicReportPage() {
  const { t } = useI18n();
  const [type, setType] = useState<ReportType>("TEXT");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [locLabel, setLocLabel] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const typeOptions: { id: ReportType; icon: any; label: string }[] = [
    { id: "TEXT", icon: Type, label: "Texto / Text" },
    { id: "VOICE", icon: FileAudio, label: "Áudio / Audio" },
    { id: "IMAGE", icon: ImageIcon, label: "Imagem / Image" },
    { id: "DOCUMENT", icon: FileText, label: "Documento / Document" },
    { id: "LOCATION", icon: MapPin, label: "Localização / Location" },
  ];

  function onFiles(e: React.ChangeEvent<HTMLInputElement>) { setFiles(Array.from(e.target.files || [])); }
  function reset() { setResult(null); setTitle(""); setContent(""); setFiles([]); setAudioFile(null); setLat(""); setLng(""); setLocLabel(""); }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const fd = new FormData();
      const payload: any = { type, title, content, source: "public-portal", metadata: { reporterName: name || undefined, reporterContact: contact || undefined } };
      if (lat && lng) payload.location = { lat: Number(lat), lng: Number(lng), label: locLabel };
      fd.append("data", JSON.stringify(payload));
      files.forEach(f => fd.append("files", f));
      if (audioFile) fd.append("files", audioFile);
      const res = await post<any>("/submissions/public", fd);
      setResult(res.submission);
    } catch (err: any) { setError(err.message); } finally { setLoading(false); }
  }

  const showAudio = type === "VOICE";
  const showImage = type === "IMAGE";
  const showDoc = type === "DOCUMENT";
  const showMapPrimary = type === "LOCATION";

  return (
    <div className="min-h-screen bg-[#f3f6fb]">
      <header className="bg-white border-b border-slate-200">
        <div className="bg-[#0b2a4a] text-blue-100 text-[11px]">
          <div className="max-w-7xl mx-auto px-6 h-9 flex items-center justify-between">
            <span className="uppercase tracking-[0.16em]">{t("report.channel")}</span>
            <span className="hidden sm:inline text-blue-200/70">{t("report.secure")}</span>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-[#0b2a4a] text-white flex items-center justify-center"><Shield size={18} /></div>
            <div>
              <div className="font-bold text-[#0b2a4a] tracking-wide">{t("brand.name")}</div>
              <div className="text-[11px] uppercase tracking-[0.14em] text-slate-500">{t("brand.tagline")}</div>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <Link to="/" className="vl-btn-secondary text-sm"><ArrowLeft size={14} className="mr-1"/> {t("report.back")}</Link>
          </div>
        </div>
      </header>

      <section className="bg-[#0b2a4a] text-white border-b border-[#123a63]">
        <div className="max-w-7xl mx-auto px-6 py-10 grid lg:grid-cols-3 gap-8 items-end">
          <div className="lg:col-span-2">
            <div className="text-xs uppercase tracking-[0.2em] text-blue-200 font-semibold mb-2">{t("report.kicker")}</div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{t("report.title")}</h1>
            <p className="text-blue-100/85 max-w-2xl leading-relaxed">{t("report.desc")}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[{i:Lock,l:t("report.trust.secure")},{i:Clock,l:t("report.trust.fast")},{i:Building2,l:t("report.trust.inst")}].map(({i:I,l})=>(
              <div key={l} className="bg-white/5 border border-white/10 rounded-md p-3"><I size={16} className="mx-auto text-blue-200 mb-1"/><div className="text-xs text-blue-100">{l}</div></div>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {result ? (
          <div className="vl-card p-10 text-center max-w-2xl mx-auto">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4"><CheckCircle2 size={28} /></div>
            <h2 className="text-xl font-semibold text-[#0b2a4a] mb-2">{t("report.success")}</h2>
            <p className="text-slate-600 mb-4">{t("report.success.desc")}</p>
            <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-sm mb-6"><span className="text-slate-500">{t("report.track")}:</span> <span className="font-mono text-slate-800">{result.id}</span></div>
            <div className="flex gap-3 justify-center"><button onClick={reset} className="vl-btn-primary">{t("report.new")}</button><Link to="/" className="vl-btn-secondary">{t("report.back")}</Link></div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <div className="vl-card">
                <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("report.type.title")}</h2></div>
                <div className="p-5 grid grid-cols-2 md:grid-cols-5 gap-3">
                  {typeOptions.map(({ id, icon: Icon, label }) => (
                    <button key={id} type="button" onClick={() => setType(id)} className={`flex flex-col items-center justify-center gap-2 p-4 rounded-md border text-sm font-medium transition ${type === id ? "bg-[#0b2a4a] text-white border-[#0b2a4a]" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"}`}>
                      <Icon size={18} /><span className="text-xs">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="vl-card">
                <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("report.details.title")}</h2></div>
                <div className="p-5 space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div><label className="vl-label">{t("report.name")}</label><input className="vl-input" value={name} onChange={e => setName(e.target.value)} /></div>
                    <div><label className="vl-label">{t("report.contact")}</label><input className="vl-input" value={contact} onChange={e => setContact(e.target.value)} /></div>
                  </div>
                  <div><label className="vl-label">{t("report.titleField")}</label><input className="vl-input" value={title} onChange={e => setTitle(e.target.value)} /></div>

                  {showAudio && <div className="p-4 bg-slate-50 border border-slate-200 rounded-md"><AudioRecorder label="Áudio / Audio" onAudio={setAudioFile} /></div>}
                  {showImage && <div><label className="vl-label">Imagem / Image</label><div className="border border-dashed border-slate-300 rounded-md p-4 bg-slate-50"><input type="file" accept="image/*" multiple className="w-full text-sm text-slate-600" onChange={onFiles} />{files.length>0 && <div className="mt-3 grid grid-cols-3 gap-2">{files.map((f,i)=>f.type.startsWith("image/")?<img key={i} src={URL.createObjectURL(f)} alt={f.name} className="h-24 w-full object-cover rounded border"/>:<div key={i} className="text-xs p-2 border rounded">{f.name}</div>)}</div>}</div></div>}
                  {showDoc && <div><label className="vl-label">Documento / Document</label><div className="border border-dashed border-slate-300 rounded-md p-4 bg-slate-50"><input type="file" accept=".pdf,.doc,.docx,.txt,image/*" multiple className="w-full text-sm text-slate-600" onChange={onFiles} />{files.length>0 && <ul className="mt-2 text-xs text-slate-600 list-disc ml-5">{files.map((f,i)=><li key={i}>{f.name}</li>)}</ul>}</div></div>}

                  <div><label className="vl-label">{t("report.content")}</label><textarea className="vl-input min-h-[140px]" value={content} onChange={e => setContent(e.target.value)} placeholder={t("report.content.ph")} required={type !== "VOICE" && type !== "IMAGE"} /></div>
                </div>
              </div>

              <div className="vl-card">
                <div className="vl-card-header"><h2 className="font-semibold text-[#0b2a4a]">{t("report.location.title")}</h2></div>
                <div className="p-5">
                  <LocationPicker lat={lat} lng={lng} label={locLabel} onChange={(v) => { setLat(v.lat); setLng(v.lng); setLocLabel(v.label); }} />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="vl-card p-5 space-y-4 lg:sticky lg:top-24">
                <div className="font-semibold text-[#0b2a4a]">{t("report.summary")}</div>
                <div className="text-sm space-y-2 text-slate-600">
                  <div className="flex justify-between"><span className="text-slate-500">{t("report.type")}</span><span className="font-medium text-slate-800">{type}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">{t("report.attachments")}</span><span className="font-medium text-slate-800">{files.length + (audioFile ? 1 : 0)}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-slate-500">{t("report.location")}</span><span className="font-medium text-slate-800 text-right">{lat && lng ? `${lat}, ${lng}` : "—"}</span></div>
                </div>
                <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-500">
                  <div className="flex gap-2"><Lock size={14} className="mt-0.5 shrink-0"/> {t("report.dataNote")}</div>
                  <div className="flex gap-2"><Clock size={14} className="mt-0.5 shrink-0"/> {t("report.sendDirect")}</div>
                </div>
                {error && <div className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-md px-3 py-2">{error}</div>}
                <button disabled={loading} className="vl-btn-primary w-full"><Send size={16} className="mr-2"/>{loading ? t("report.sending") : t("report.submit")}</button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
