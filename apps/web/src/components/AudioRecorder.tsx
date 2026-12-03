import { useEffect, useRef, useState } from "react";
import { Mic, Square, Upload, Trash2 } from "lucide-react";
import { useI18n } from "../i18n/useI18n";

interface Props { onAudio: (file: File | null) => void; label?: string; }

export default function AudioRecorder({ onAudio, label }: Props) {
  const { t } = useI18n();
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl); }, [audioUrl]);

  async function start() {
    setError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunks.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        const file = new File([blob], `recording-${Date.now()}.webm`, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(url);
        onAudio(file);
        stream.getTracks().forEach(tk => tk.stop());
      };
      mr.start();
      mediaRecorder.current = mr;
      setRecording(true);
    } catch (e: any) { setError(e?.message || "Microphone access denied"); }
  }

  function stop() { mediaRecorder.current?.stop(); setRecording(false); }
  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(URL.createObjectURL(f));
    onAudio(f);
  }
  function clear() { if (audioUrl) URL.revokeObjectURL(audioUrl); setAudioUrl(null); onAudio(null); }

  return (
    <div className="space-y-3">
      {label && <label className="vl-label">{label}</label>}
      <div className="flex flex-wrap gap-2">
        {!recording ? (
          <button type="button" onClick={start} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-red-50 text-red-700 border border-red-200 text-[12px] font-medium hover:bg-red-100 transition"><Mic size={16}/> {t("audio.record")}</button>
        ) : (
          <button type="button" onClick={stop} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-red-600 text-white text-[12px] font-medium hover:bg-red-700 transition"><Square size={16}/> {t("audio.stop")}</button>
        )}
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#111318]/15 text-[#111318]/70 text-[12px] font-medium hover:bg-[#f7f6f1] cursor-pointer transition">
          <Upload size={16}/> {t("audio.upload")}
          <input type="file" accept="audio/*" className="hidden" onChange={onFile} />
        </label>
        {audioUrl && <button type="button" onClick={clear} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#111318]/15 text-[#111318]/70 text-[12px] font-medium hover:bg-[#f7f6f1] transition"><Trash2 size={16}/> {t("audio.remove")}</button>}
      </div>
      {recording && <div className="text-sm text-red-600 flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"/> {t("audio.recording")}</div>}
      {error && <div className="text-sm text-red-600">{error}</div>}
      {audioUrl && <audio controls src={audioUrl} className="w-full" />}
    </div>
  );
}
