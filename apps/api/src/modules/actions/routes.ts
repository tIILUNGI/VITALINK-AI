import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth, requireRole } from "../../middleware/auth";
import { createActionSchema, actionStatusSchema } from "@vitalink/validation";
import { audit } from "../../shared/audit";
import { broadcast } from "../../websocket/hub";
import { HttpError } from "../../shared/httpError";

export const actionsRouter = Router();

actionsRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const status = req.query.status as string | undefined;
  const actions = await prisma.action.findMany({
    where: status ? { status: status as any } : undefined,
    include: { twin: { select: { id: true, name: true } }, incident: { select: { id: true, title: true } }, assignedOrg: true, approvals: { orderBy: { createdAt: "desc" }, take: 3 } },
    orderBy: { createdAt: "desc" }, take: 100
  });
  res.json({ actions });
}));

actionsRouter.post("/", requireAuth, requireRole("ADMIN", "OPERATOR", "INSTITUTION"), asyncHandler(async (req, res) => {
  const input = createActionSchema.parse(req.body);
  const action = await prisma.action.create({
    data: { ...input, status: "PENDING_APPROVAL", requiresHumanApproval: true }
  });
  await audit(req.user!.id, "CREATE", "Action", action.id, input);
  broadcast("action.updated", { actionId: action.id });
  res.status(201).json({ action });
}));

actionsRouter.post("/:id/approve", requireAuth, requireRole("ADMIN", "OPERATOR"), asyncHandler(async (req, res) => {
  const action = await prisma.action.findUnique({ where: { id: String(req.params.id) } });
  if (!action) throw new HttpError(404, "Action not found");
  const status = req.body?.approved === false ? "REJECTED" : "APPROVED";
  const updated = await prisma.action.update({ where: { id: action.id }, data: { status: status as any } });
  await prisma.approval.create({ data: { actionId: action.id, approvedById: req.user!.id, status, notes: req.body?.notes } });
  if (action.twinId) await prisma.twinEvent.create({ data: { twinId: action.twinId, eventType: "ACTION_APPROVAL", title: `Action ${status.toLowerCase()}`, details: { actionId: action.id, notes: req.body?.notes } as any, provenance: "HUMAN_CONFIRMED" } });
  await audit(req.user!.id, status === "APPROVED" ? "APPROVE" : "REJECT", "Action", action.id, req.body);
  broadcast("action.updated", { actionId: action.id, status });
  res.json({ action: updated });
}));

actionsRouter.post("/:id/assign", requireAuth, requireRole("ADMIN", "OPERATOR"), asyncHandler(async (req, res) => {
  const { organizationId, assignee, notes } = req.body || {};
  const action = await prisma.action.findUnique({ where: { id: String(req.params.id) } });
  if (!action) throw new HttpError(404, "Action not found");
  if (action.status !== "APPROVED" && action.status !== "ASSIGNED") throw new HttpError(400, "Action must be approved before assignment");
  const updated = await prisma.action.update({ where: { id: action.id }, data: { status: "ASSIGNED", assignedOrgId: organizationId || null } });
  await prisma.assignment.create({ data: { actionId: action.id, assignee: assignee || organizationId || "unassigned", notes } });
  await audit(req.user!.id, "ASSIGN", "Action", action.id, req.body);
  broadcast("action.updated", { actionId: action.id, status: "ASSIGNED" });
  res.json({ action: updated });
}));

actionsRouter.patch("/:id/status", requireAuth, requireRole("ADMIN", "OPERATOR", "INSTITUTION"), asyncHandler(async (req, res) => {
  const input = actionStatusSchema.parse(req.body);
  const action = await prisma.action.findUnique({ where: { id: String(req.params.id) } });
  if (!action) throw new HttpError(404, "Action not found");
  if (action.requiresHumanApproval && ["ASSIGNED","IN_PROGRESS","COMPLETED"].includes(input.status) && !["APPROVED","ASSIGNED","IN_PROGRESS","COMPLETED"].includes(action.status)) {
    throw new HttpError(400, "Action requires approval before execution");
  }
  const updated = await prisma.action.update({ where: { id: action.id }, data: { status: input.status as any, result: input.note ? [action.result, input.note].filter(Boolean).join("\n") : action.result } });
  if (input.status === "COMPLETED" && action.incidentId) {
    const openActions = await prisma.action.count({ where: { incidentId: action.incidentId, status: { notIn: ["COMPLETED","CANCELLED","REJECTED"] } } });
    if (openActions === 0) {
      await prisma.incident.update({ where: { id: action.incidentId }, data: { status: "RESOLVED", resolvedAt: new Date() } });
      if (action.twinId) await prisma.digitalTwin.update({ where: { id: action.twinId }, data: { status: "RESOLVED" } });
    }
  }
  await audit(req.user!.id, "UPDATE_STATUS", "Action", action.id, input);
  broadcast("action.updated", { actionId: action.id, status: input.status });
  res.json({ action: updated });
}));
