import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuid } from "uuid";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { HttpError } from "../../shared/httpError";
import { signToken, verifyPassword } from "../../shared/auth";
import { loginSchema } from "@vitalink/validation";
import { requireAuth } from "../../middleware/auth";
import { env } from "../../config/env";
import { audit } from "../../shared/audit";

fs.mkdirSync(env.storageLocalPath, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.storageLocalPath),
  filename: (_req, file, cb) => cb(null, `avatar-${uuid()}${path.extname(file.originalname || "")}`)
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

export const authRouter = Router();

authRouter.post("/login", asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw new HttpError(401, "Invalid credentials");
  }
  const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role, organizationId: user.organizationId });
  res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, organizationId: user.organizationId, avatarUrl: user.avatarUrl } });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, email: true, name: true, role: true, organizationId: true, avatarUrl: true } });
  res.json({ user });
}));

authRouter.patch("/profile", requireAuth, upload.single("avatar"), asyncHandler(async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : undefined;
  const file = req.file;
  const data: any = {};
  if (name) data.name = name;
  if (file) data.avatarUrl = `/uploads/${path.basename(file.path)}`;
  const user = await prisma.user.update({ where: { id: req.user!.id }, data, select: { id: true, email: true, name: true, role: true, organizationId: true, avatarUrl: true } });
  await audit(req.user!.id, "UPDATE_PROFILE", "User", user.id, { name: data.name, avatar: !!data.avatarUrl });
  res.json({ user });
}));
