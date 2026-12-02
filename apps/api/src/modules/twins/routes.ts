import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth } from "../../middleware/auth";
import { HttpError } from "../../shared/httpError";

export const twinsRouter = Router();

twinsRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const type = req.query.type as string | undefined;
  const twins = await prisma.digitalTwin.findMany({
    where: type ? { type: type as any } : undefined,
    include: { incident: { select: { id: true, type: true, status: true } }, _count: { select: { events: true, evidences: true, actions: true } } },
    orderBy: { updatedAt: "desc" }, take: 100
  });
  res.json({ twins });
}));

twinsRouter.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const twin = await prisma.digitalTwin.findUnique({
    where: { id: String(req.params.id) },
    include: {
      incident: true,
      evidences: { orderBy: { createdAt: "desc" } },
      assessments: { orderBy: { createdAt: "desc" }, take: 5 },
      actions: { orderBy: { createdAt: "desc" }, include: { assignedOrg: true } },
      outgoingRelations: { include: { toTwin: true } },
      incomingRelations: { include: { fromTwin: true } },
    }
  });
  if (!twin) throw new HttpError(404, "Twin not found");
  res.json({ twin });
}));

twinsRouter.get("/:id/events", requireAuth, asyncHandler(async (req, res) => {
  const events = await prisma.twinEvent.findMany({ where: { twinId: String(req.params.id) }, orderBy: { createdAt: "desc" }, take: 100 });
  res.json({ events });
}));
