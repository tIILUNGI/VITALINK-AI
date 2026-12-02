import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth } from "../../middleware/auth";

export const incidentsRouter = Router();

incidentsRouter.get("/", requireAuth, asyncHandler(async (_req, res) => {
  const incidents = await prisma.incident.findMany({
    include: { twin: { select: { id: true, status: true } }, _count: { select: { submissions: true, evidences: true, actions: true } } },
    orderBy: { createdAt: "desc" }, take: 100
  });
  res.json({ incidents });
}));

incidentsRouter.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const incident = await prisma.incident.findUnique({
    where: { id: String(req.params.id) },
    include: { twin: true, submissions: { include: { mediaAssets: true } }, evidences: true, assessments: { orderBy: { createdAt: "desc" } }, actions: { orderBy: { createdAt: "desc" } } }
  });
  res.json({ incident });
}));
