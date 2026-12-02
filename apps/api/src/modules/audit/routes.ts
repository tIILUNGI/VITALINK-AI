import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth, requireRole } from "../../middleware/auth";

export const auditRouter = Router();

auditRouter.get("/", requireAuth, requireRole("ADMIN", "OPERATOR"), asyncHandler(async (_req, res) => {
  const logs = await prisma.auditLog.findMany({ include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ logs });
}));
