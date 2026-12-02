import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth, requireRole } from "../../middleware/auth";
import { verificationSchema } from "@vitalink/validation";
import { audit } from "../../shared/audit";
import { broadcast } from "../../websocket/hub";

export const verificationsRouter = Router();

verificationsRouter.post("/", requireAuth, requireRole("ADMIN", "OPERATOR", "INSTITUTION"), asyncHandler(async (req, res) => {
  const input = verificationSchema.parse(req.body);
  const verification = await prisma.verification.create({
    data: { twinId: input.twinId, evidenceId: input.evidenceId, status: input.status as any, notes: input.notes, verifiedById: req.user!.id }
  });
  if (input.evidenceId) {
    await prisma.evidence.update({ where: { id: input.evidenceId }, data: { provenance: input.status as any } }).catch(() => {});
  }
  await prisma.twinEvent.create({
    data: { twinId: input.twinId, eventType: "VERIFICATION", title: `Verification: ${input.status}`, details: { verificationId: verification.id, notes: input.notes } as any, provenance: input.status as any }
  });
  await audit(req.user!.id, "VERIFY", "Verification", verification.id, input);
  broadcast("twin.updated", { twinId: input.twinId });
  res.status(201).json({ verification });
}));

verificationsRouter.get("/", requireAuth, asyncHandler(async (_req, res) => {
  const verifications = await prisma.verification.findMany({ include: { verifiedBy: { select: { id: true, name: true } }, twin: { select: { id: true, name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  res.json({ verifications });
}));
