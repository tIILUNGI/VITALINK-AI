import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth, requireRole } from "../../middleware/auth";
import { audit } from "../../shared/audit";

export const settingsRouter = Router();

const DEFAULTS: Array<{key:string; value:any; category:string}> = [
  { key: "platform.name", value: "VITALINK AI", category: "general" },
  { key: "platform.language", value: "pt", category: "general" },
  { key: "operations.autoAssign", value: false, category: "operations" },
  { key: "operations.requireApproval", value: true, category: "operations" },
  { key: "alerts.criticalEscalationMinutes", value: 15, category: "alerts" },
  { key: "alerts.notifyOnNewSubmission", value: true, category: "alerts" },
  { key: "security.auditRetentionDays", value: 365, category: "security" },
  { key: "security.mfaRequired", value: false, category: "security" },
];

settingsRouter.get("/", requireAuth, asyncHandler(async (_req, res) => {
  const existing = await prisma.setting.findMany();
  const map = new Map(existing.map(s => [s.key, s]));
  const settings = DEFAULTS.map(d => map.get(d.key) || { ...d, id: null, updatedAt: null });
  // include any custom settings
  for (const s of existing) if (!DEFAULTS.find(d => d.key === s.key)) settings.push(s);
  res.json({ settings });
}));

settingsRouter.put("/", requireAuth, requireRole("ADMIN", "OPERATOR"), asyncHandler(async (req, res) => {
  const items: Array<{key:string; value:any; category?:string}> = req.body?.settings || [];
  const out = [];
  for (const item of items) {
    if (!item.key) continue;
    const s = await prisma.setting.upsert({
      where: { key: item.key },
      update: { value: item.value, category: item.category || "general", updatedBy: req.user!.id },
      create: { key: item.key, value: item.value, category: item.category || "general", updatedBy: req.user!.id }
    });
    out.push(s);
  }
  await audit(req.user!.id, "UPDATE_SETTINGS", "Setting", undefined, { keys: items.map(i=>i.key) });
  res.json({ settings: out });
}));
