import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { get, api } from "../services/api";
import { useI18n } from "../i18n/useI18n";
import { Save, SlidersHorizontal, Bell, Shield, Brain, Database, Globe } from "lucide-react";

type Setting = { key: string; value: any; category: string };

const CAT_ICONS: Record<string, any> = { general: SlidersHorizontal, notifications: Bell, security: Shield, ai: Brain, data: Database, integration: Globe };

const DESCS: Record<string, { en: string; pt: string }> = {
  "general.orgName": { en: "Organization name displayed across the platform.", pt: "Nome da organização exibido na plataforma." },
  "general.defaultLanguage": { en: "Default language for new users and public pages.", pt: "Idioma padrão para novos utilizadores e páginas públicas." },
  "general.timezone": { en: "Default timezone for operational timestamps.", pt: "Fuso horário padrão para registos operacionais." },
  "notifications.emailAlerts": { en: "Send email alerts for critical events.", pt: "Enviar alertas por email para eventos críticos." },
  "notifications.pushAlerts": { en: "Enable in-app push notifications.", pt: "Ativar notificações push na aplicação." },
  "notifications.criticalOnly": { en: "Only notify for critical and high severity.", pt: "Notificar apenas severidade crítica e alta." },
  "security.requireApproval": { en: "Require human approval before executing actions.", pt: "Exigir aprovação humana antes de executar ações." },
  "security.sessionTimeout": { en: "Session timeout in minutes.", pt: "Tempo limite de sessão em minutos." },
  "security.auditRetentionDays": { en: "Days to retain audit logs.", pt: "Dias de retenção de logs de auditoria." },
  "ai.provider": { en: "AI provider used for analysis.", pt: "Fornecedor de IA usado para análise." },
  "ai.autoTriage": { en: "Automatically triage incoming submissions.", pt: "Triagem automática de submissões recebidas." },
  "ai.confidenceThreshold": { en: "Minimum confidence for AI recommendations.", pt: "Confiança mínima para recomendações de IA." },
};

export default function SettingsPage() {
  const { t, lang } = useI18n();
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["settings"], queryFn: () => get<any>("/settings") });
  const [local, setLocal] = useState<Setting[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => { if (data?.settings) setLocal(data.settings); }, [data]);

  const mut = useMutation({
    mutationFn: (settings: Setting[]) => api<any>("/settings", { method: "PUT", body: JSON.stringify({ settings }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["settings"] }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  });

  function update(key: string, value: any) { setLocal(prev => prev.map(s => s.key === key ? { ...s, value } : s)); }
  if (isLoading) return <div className="text-slate-500">{t("common.loading")}</div>;

  const cats = Array.from(new Set(local.map(s => s.category)));
  const label = (k: string) => k.split(".").slice(1).join(" ").replace(/([A-Z])/g, " $1").replace(/^./, c => c.toUpperCase()).trim();
  const desc = (k: string) => { const d = DESCS[k]; return d ? (lang === "pt" ? d.pt : d.en) : null; };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-[#0b2a4a]">{t("nav.settings")}</h1>
        <button onClick={() => mut.mutate(local)} disabled={mut.isPending} className="vl-btn-primary"><Save size={16} className="mr-2" />{mut.isPending ? "..." : t("common.save")}</button>
      </div>

      {saved && <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-4 py-2">{t("common.saved")}</div>}

      <div className="grid gap-6">
        {cats.map(cat => {
          const Icon = CAT_ICONS[cat] || SlidersHorizontal;
          const items = local.filter(s => s.category === cat);
          return (
            <div key={cat} className="vl-card">
              <div className="vl-card-header flex items-center gap-3">
                <div className="w-8 h-8 rounded-md bg-slate-100 text-[#0b2a4a] flex items-center justify-center"><Icon size={16}/></div>
                <div>
                  <h2 className="font-semibold text-[#0b2a4a] capitalize">{cat}</h2>
                  <div className="text-xs text-slate-500">{items.length} {lang === "pt" ? "definições" : "settings"}</div>
                </div>
              </div>
              <div className="divide-y divide-slate-100">
                {items.map(s => (
                  <div key={s.key} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900">{label(s.key)}</div>
                      {desc(s.key) && <div className="text-xs text-slate-500 mt-0.5">{desc(s.key)}</div>}
                    </div>
                    <div className="shrink-0">
                      {typeof s.value === "boolean" ? (
                        <button onClick={() => update(s.key, !s.value)} className={`w-11 h-6 rounded-full transition relative ${s.value ? "bg-[#0b2a4a]" : "bg-slate-300"}`}>
                          <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition ${s.value ? "left-[22px]" : "left-0.5"}`} />
                        </button>
                      ) : typeof s.value === "number" ? (
                        <input type="number" className="vl-input w-32 text-sm" value={s.value} onChange={e => update(s.key, Number(e.target.value))} />
                      ) : (
                        <input className="vl-input w-full sm:w-64 text-sm" value={String(s.value ?? "")} onChange={e => update(s.key, e.target.value)} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
