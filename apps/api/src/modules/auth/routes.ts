import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { v4 as uuid } from "uuid";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { HttpError } from "../../shared/httpError";
import { hashPassword, signToken, verifyPassword } from "../../shared/auth";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "@vitalink/validation";
import { requireAuth } from "../../middleware/auth";
import { env } from "../../config/env";
import { audit } from "../../shared/audit";
import { sendPasswordResetEmail } from "../../shared/mailer";
import { avatarExtension, avatarFileFilter } from "../../shared/uploads";
import { rateLimit } from "../../middleware/security";

const loginLimit = rateLimit({ keyPrefix: "auth-login", windowMs: 10 * 60 * 1000, max: 10 });
const registerLimit = rateLimit({ keyPrefix: "auth-register", windowMs: 60 * 60 * 1000, max: 5 });
const forgotLimit = rateLimit({ keyPrefix: "auth-forgot", windowMs: 60 * 60 * 1000, max: 5 });
const resetLimit = rateLimit({ keyPrefix: "auth-reset", windowMs: 60 * 60 * 1000, max: 10 });

fs.mkdirSync(env.storageLocalPath, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.storageLocalPath),
  filename: (_req, file, cb) => cb(null, `avatar-${uuid()}${avatarExtension(file.mimetype)}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: avatarFileFilter
});

export const authRouter = Router();

authRouter.post("/login", loginLimit, asyncHandler(async (req, res) => {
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

authRouter.post("/register", registerLimit, asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const email = input.email.toLowerCase().trim();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new HttpError(409, "An account with this email already exists");
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { name: input.name.trim(), email, passwordHash, role: "VIEWER" },
    select: { id: true, email: true, name: true, role: true, organizationId: true, avatarUrl: true }
  });
  await audit(user.id, "REGISTER", "User", user.id, { email: user.email });
  const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role, organizationId: user.organizationId });
  res.status(201).json({ token, user });
}));

authRouter.post("/forgot-password", forgotLimit, asyncHandler(async (req, res) => {
  const input = forgotPasswordSchema.parse(req.body);
  const email = input.email.toLowerCase().trim();
  const generic = { ok: true, message: "If an account exists for this email, a reset link has been sent." };
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.json(generic);

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() }
  });
  await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt } });

  const baseUrl = env.appUrl.replace(/\/$/, "");
  const resetUrl = `${baseUrl}/reset-password?token=${rawToken}`;
  const mail = await sendPasswordResetEmail(user.email, user.name, resetUrl);
  await audit(user.id, "FORGOT_PASSWORD", "User", user.id, { delivered: mail.delivered });

  return res.json({ ...generic, ...(mail.devResetUrl ? { devResetUrl: mail.devResetUrl } : {}) });
}));

authRouter.post("/reset-password", resetLimit, asyncHandler(async (req, res) => {
  const input = resetPasswordSchema.parse(req.body);
  const tokenHash = crypto.createHash("sha256").update(input.token).digest("hex");
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    throw new HttpError(400, "Invalid or expired reset token");
  }
  const passwordHash = await hashPassword(input.password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.passwordResetToken.updateMany({ where: { userId: record.userId, usedAt: null, id: { not: record.id } }, data: { usedAt: new Date() } })
  ]);
  await audit(record.userId, "RESET_PASSWORD", "User", record.userId);
  res.json({ ok: true, message: "Password updated successfully" });
}));
