import { useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Send, CheckCircle2, ArrowLeft, FileText, Image as ImageIcon, FileAudio, MapPin, Type, Lock, Clock, Building2 } from "lucide-react";
import { post } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import LanguageToggle from "../components/LanguageToggle";
import BrandLogo from "../components/BrandLogo";
import AudioRecorder from "../components/AudioRecorder";
import LocationPicker from "../components/LocationPicker";

type ReportType = "TEXT" | "VOICE" | "IMAGE" | "DOCUMENT" | "LOCATION";

function Wave({ fill }: { fill: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 leading-[0]">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="block h-[56px] w-full md:h-[92px]" aria-hidden="true">
        <path fill={fill} d="M0,120 L1440,120 L1440,52 C1272,96 1092,18 912,42 C732,66 552,110 372,84 C192,58 78,20 0,56 Z" />
      </svg>
    </div>
  );
}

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

  const titleWords = t("report.title").split(" ");
  const titleLast = titleWords.pop();

  const trust = [
    { icon: Lock, label: t("report.trust.secure") },
    { icon: Clock, label: t("report.trust.fast") },
    { icon: Building2, label: t("report.trust.inst") },
  ];

  return (
    <div className="min-h-screen bg-[#f4f2ec]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05070d]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/"><BrandLogo dark /></Link>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden lg:flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/35">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              {t("report.channel")}
            </span>
            <LanguageToggle dark />
            <Link to="/" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2 text-[12px] text-white/70 transition hover:bg-white/[0.1] hover:text-white">
              <ArrowLeft size={13} /> <span className="hidden sm:inline">{t("report.back")}</span>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#05070d] pb-28 pt-14 text-white md:pt-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-40 -top-44 h-[520px] w-[520px] rounded-full bg-[#1d6bff]/20 blur-[130px]" />
          <div className="absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[#0a2e73]/30 blur-[120px]" />
          <svg viewBox="0 0 1440 700" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-70">
            <defs>
              <linearGradient id="reportRibbon" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2e7cff" stopOpacity="0" />
                <stop offset="50%" stopColor="#2e7cff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#0a2e73" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M-120,620 C220,420 460,700 760,500 C1060,300 1260,520 1560,260" fill="none" stroke="url(#reportRibbon)" strokeWidth="70" opacity=".3" style={{ filter: "blur(34px)" }} />
            <path d="M-120,610 C220,410 460,690 760,490 C1060,290 1260,510 1560,250" fill="none" stroke="url(#reportRibbon)" strokeWidth="1.2" opacity=".55" />
          </svg>
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.35fr_1fr] lg:items-end">
          <div>
            <div className="vl-kicker vl-kicker-dark">{t("report.kicker")}</div>
            <h1 className="mt-5 text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
              {titleWords.join(" ")} <span className="vl-serif text-[#5ea2ff]">{titleLast}</span>
            </h1>
            <p className="mt-5 max-w-[540px] text-[13px] leading-relaxed text-white/45 sm:text-[14px]">{t("report.desc")}</p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.16em] text-white/45">
              <Shield size={12} className="text-[#5ea2ff]" /> {t("report.secure")}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {trust.map(({ icon: Icon, label }) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 text-center sm:p-4">
                <Icon size={16} className="mx-auto text-[#5ea2ff]" />
                <div className="mt-2 text-[10px] leading-snug text-white/55">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <Wave fill="#f4f2ec" />
      </section>

      <main className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        {result ? (
          <div className="vl-card mx-auto mt-10 max-w-2xl p-9 text-center sm:p-12">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
              <CheckCircle2 size={26} />
            </div>
            <div className="vl-kicker justify-center">{t("report.channel")}</div>
            <h2 className="mt-3 text-[26px] font-semibold tracking-[-0.035em] text-[#111318]">{t("report.success")}</h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#111318]/50">{t("report.success.desc")}</p>
            <div className="mx-auto mt-6 max-w-sm rounded-xl border border-[#111318]/10 bg-[#f7f6f1] px-4 py-3 text-left">
              <div className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#111318]/40">{t("report.track")}</div>
              <div className="mt-1 font-mono text-[13px] text-[#111318]/80">{result.id}</div>
            </div>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button onClick={reset} className="vl-btn-primary">{t("report.new")}</button>
              <Link to="/" className="vl-btn-secondary">{t("report.back")}</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="grid gap-6 pt-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="vl-card">
                <div className="vl-card-header flex items-center justify-between">
                  <h2 className="text-[13px] font-medium text-[#111318]">{t("report.type.title")}</h2>
                  <span className="hidden text-[9px] uppercase tracking-[0.18em] text-[#111318]/35 sm:block">{t("report.channel")}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 p-5 sm:grid-cols-3 md:grid-cols-5">
                  {typeOptions.map(({ id, icon: Icon, label }) => (
                    <button key={id} type="button" onClick={() => setType(id)} aria-pressed={type === id} className={`flex flex-col items-center justify-center gap-2 rounded-xl border px-3 py-4 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d6bff] ${type === id ? "border-[#05070d] bg-[#05070d] text-white shadow-[0_16px_30px_-18px_rgba(5,7,13,0.9)]" : "border-transparent bg-[#f7f6f1] text-[#111318]/60 hover:border-[#111318]/15 hover:bg-white hover:text-[#111318]"}`}>
                      <Icon size={17} /><span className="text-center leading-tight">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="vl-card">
                <div className="vl-card-header"><h2 className="text-[13px] font-medium text-[#111318]">{t("report.details.title")}</h2></div>
                <div className="space-y-4 p-5">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div><label htmlFor="report-name" className="vl-label">{t("report.name")}</label><input id="report-name" name="name" autoComplete="name" className="vl-input" value={name} onChange={e => setName(e.target.value)} /></div>
                    <div><label htmlFor="report-contact" className="vl-label">{t("report.contact")}</label><input id="report-contact" name="contact" autoComplete="email" className="vl-input" value={contact} onChange={e => setContact(e.target.value)} /></div>
                  </div>
                  <div><label htmlFor="report-title" className="vl-label">{t("report.titleField")}</label><input id="report-title" name="title" className="vl-input" value={title} onChange={e => setTitle(e.target.value)} /></div>

                  {showAudio && <div className="rounded-xl border border-[#111318]/10 bg-[#f7f6f1] p-4"><AudioRecorder label="Áudio / Audio" onAudio={setAudioFile} /></div>}
                  {showImage && <div><label htmlFor="report-images" className="vl-label">Imagem / Image</label><div className="rounded-xl border border-dashed border-[#111318]/20 bg-[#f7f6f1] p-4"><input id="report-images" name="images" type="file" accept="image/*" multiple aria-label="Imagem / Image" className="w-full text-[12px] text-[#111318]/55 file:mr-3 file:rounded-full file:border-0 file:bg-[#111318] file:px-3 file:py-1.5 file:text-[11px] file:font-medium file:text-white" onChange={onFiles} />{files.length>0 && <div className="mt-3 grid grid-cols-3 gap-2">{files.map((f,i)=>f.type.startsWith("image/")?<img key={i} src={URL.createObjectURL(f)} alt={f.name} className="h-24 w-full rounded-lg border border-[#111318]/10 object-cover"/>:<div key={i} className="rounded-lg border border-[#111318]/10 bg-white p-2 text-[11px] text-[#111318]/60">{f.name}</div>)}</div>}</div></div>}
                  {showDoc && <div><label htmlFor="report-documents" className="vl-label">Documento / Document</label><div className="rounded-xl border border-dashed border-[#111318]/20 bg-[#f7f6f1] p-4"><input id="report-documents" name="documents" type="file" accept=".pdf,.txt,image/*" multiple aria-label="Documento / Document" className="w-full text-[12px] text-[#111318]/55 file:mr-3 file:rounded-full file:border-0 file:bg-[#111318] file:px-3 file:py-1.5 file:text-[11px] file:font-medium file:text-white" onChange={onFiles} />{files.length>0 && <ul className="mt-2 ml-5 list-disc text-[11px] text-[#111318]/55">{files.map((f,i)=><li key={i}>{f.name}</li>)}</ul>}</div></div>}

                  <div><label htmlFor="report-content" className="vl-label">{t("report.content")}</label><textarea id="report-content" name="content" className="vl-input min-h-[150px]" value={content} onChange={e => setContent(e.target.value)} placeholder={t("report.content.ph")} required={type !== "VOICE" && type !== "IMAGE"} /></div>
                </div>
              </div>

              <div className="vl-card">
                <div className="vl-card-header"><h2 className="text-[13px] font-medium text-[#111318]">{t("report.location.title")}</h2></div>
                <div className="p-5">
                  <LocationPicker lat={lat} lng={lng} label={locLabel} onChange={(v) => { setLat(v.lat); setLng(v.lng); setLocLabel(v.label); }} />
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl bg-[#05070d] p-6 text-white shadow-[0_40px_100px_-50px_rgba(0,0,0,0.9)] lg:sticky lg:top-24">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] font-medium">{t("report.summary")}</div>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-white/40"><Shield size={13} /></span>
                </div>
                <div className="mt-5 space-y-3 text-[12px]">
                  <div className="flex justify-between gap-4"><span className="text-white/40">{t("report.type")}</span><span className="font-medium text-white/85">{type}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-white/40">{t("report.attachments")}</span><span className="font-medium text-white/85">{files.length + (audioFile ? 1 : 0)}</span></div>
                  <div className="flex justify-between gap-4"><span className="text-white/40">{t("report.location")}</span><span className="text-right font-medium text-white/85">{lat && lng ? `${lat}, ${lng}` : "N/D"}</span></div>
                </div>
                <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-white/40">
                  <div className="flex gap-2"><Lock size={13} className="mt-0.5 shrink-0 text-[#5ea2ff]" /> {t("report.dataNote")}</div>
                  <div className="flex gap-2"><Clock size={13} className="mt-0.5 shrink-0 text-[#5ea2ff]" /> {t("report.sendDirect")}</div>
                </div>
                {error && <div role="alert" className="mt-4 rounded-xl border border-red-400/25 bg-red-500/10 px-3 py-2 text-[12px] text-red-300">{error}</div>}
                <button type="submit" disabled={loading} className="vl-btn-primary mt-5 w-full disabled:opacity-60"><Send size={15} className="mr-2" />{loading ? t("report.sending") : t("report.submit")}</button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
