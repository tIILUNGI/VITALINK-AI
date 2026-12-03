import { useState, useEffect } from "react";
import { useAuthStore } from "../stores/auth";
import { api } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import { Camera, Save, User } from "lucide-react";

export default function ProfilePage() {
  const { t } = useI18n();
  const { user, token, setAuth } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(user?.avatarUrl || null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { if (user?.name) setName(user.name); if (user?.avatarUrl) setPreview(user.avatarUrl); }, [user]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setMsg("");
    try {
      const fd = new FormData();
      fd.append("name", name);
      if (avatarFile) fd.append("avatar", avatarFile);
      const res = await api<any>("/auth/profile", { method: "PATCH", body: fd });
      if (token) setAuth(token, res.user);
      setMsg(t("common.saved"));
      setAvatarFile(null);
    } catch (err: any) { setMsg(err.message || t("common.error")); }
    finally { setSaving(false); }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="mt-3 vl-app-title">{t("nav.profile")}</h1>
      </div>

      <form onSubmit={save} className="vl-card">
        <div className="vl-card-header"><h2 className="font-semibold text-[#111318]">{t("profile.account")}</h2></div>
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-5">
            <div className="relative">
              {preview ? <img src={preview} alt="" className="w-20 h-20 rounded-full object-cover border border-[#111318]/10" /> : <div className="w-20 h-20 rounded-full bg-[#111318]/[0.05] border border-[#111318]/10 flex items-center justify-center text-[#111318]/35"><User size={28}/></div>}
              <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#1d6bff] text-white flex items-center justify-center cursor-pointer hover:bg-[#0f5ce0]">
                <Camera size={14} />
                <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) { setAvatarFile(f); setPreview(URL.createObjectURL(f)); } }} />
              </label>
            </div>
            <div className="text-sm text-[#111318]/60">
              <div className="font-medium text-[#111318]">{user?.name}</div>
              <div>{user?.email}</div>
              <div className="text-xs text-[#111318]/45 mt-1">{t("profile.avatarHint")}</div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div><label className="vl-label">{t("profile.name")}</label><input className="vl-input" value={name} onChange={e => setName(e.target.value)} /></div>
            <div><label className="vl-label">Email</label><input className="vl-input bg-[#f7f6f1] text-[#111318]/45" value={user?.email || ""} disabled /></div>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div><label className="vl-label">{t("profile.role")}</label><input className="vl-input bg-[#f7f6f1] text-[#111318]/45" value={user?.role || ""} disabled /></div>
            <div><label className="vl-label">{t("profile.org")}</label><input className="vl-input bg-[#f7f6f1] text-[#111318]/50" value={user?.organizationId || "N/D"} disabled /></div>
          </div>

          {msg && <div className="text-sm text-[#111318]/70 bg-[#f7f6f1] border border-[#111318]/10 rounded-xl px-3 py-2">{msg}</div>}
          <div><button disabled={saving} className="vl-btn-primary"><Save size={16} className="mr-2"/>{saving ? "..." : t("common.save")}</button></div>
        </div>
      </form>
    </div>
  );
}
