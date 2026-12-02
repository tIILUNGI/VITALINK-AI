import { Router } from "express";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth } from "../../middleware/auth";

export const notificationsRouter = Router();

notificationsRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const role = req.user!.role;
  const notifications = await prisma.notification.findMany({
    where: { OR: [{ targetRole: role as any }, { targetRole: null }] },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  const unread = notifications.filter(n => !n.read).length;
  res.json({ notifications, unread });
}));

notificationsRouter.patch("/:id/read", requireAuth, asyncHandler(async (req, res) => {
  const n = await prisma.notification.update({ where: { id: String(req.params.id) }, data: { read: true } });
  res.json({ notification: n });
}));

notificationsRouter.post("/read-all", requireAuth, asyncHandler(async (req, res) => {
  const role = req.user!.role;
  await prisma.notification.updateMany({ where: { read: false, OR: [{ targetRole: role as any }, { targetRole: null }] }, data: { read: true } });
  res.json({ ok: true });
}));
