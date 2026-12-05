import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuid } from "uuid";
import { prisma } from "../../database/prisma";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth } from "../../middleware/auth";
import { createSubmissionSchema } from "@vitalink/validation";
import { env } from "../../config/env";
import { audit } from "../../shared/audit";
import { processSubmission } from "../../agents/pipeline";
import { HttpError } from "../../shared/httpError";
import { reportFileFilter, uploadExtension } from "../../shared/uploads";
import { rateLimit } from "../../middleware/security";

fs.mkdirSync(env.storageLocalPath, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.storageLocalPath),
  filename: (_req, file, cb) => cb(null, `${uuid()}${uploadExtension(file.mimetype)}`)
});
const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: reportFileFilter
});
const publicReportLimit = rateLimit({ keyPrefix: "public-report", windowMs: 60 * 60 * 1000, max: 20 });

function parseSubmissionBody(body: any) {
  if (typeof body?.data === "string") {
    try {
      return JSON.parse(body.data);
    } catch {
      throw new HttpError(400, "Invalid submission payload");
    }
  }
  return body;
}

function displayName(filename: string) {
  return path.basename(filename || "file").slice(0, 200);
}

export const submissionsRouter = Router();

// Public report endpoint - no authentication required
submissionsRouter.post("/public", publicReportLimit, upload.array("files", 6), asyncHandler(async (req, res) => {
  const body = parseSubmissionBody(req.body);
  const input = createSubmissionSchema.parse(body);
  const files = (req.files as Express.Multer.File[]) || [];

  const submission = await prisma.submission.create({
    data: {
      type: input.type,
      title: input.title,
      content: input.content,
      source: input.source || "public-portal",
      status: "RECEIVED",
      latitude: input.location?.lat,
      longitude: input.location?.lng,
      locationLabel: input.location?.label,
      metadata: { ...(input.metadata as any || {}), publicReport: true },
      mediaAssets: {
        create: files.map(f => ({
          kind: f.mimetype.startsWith("image/") ? "IMAGE" : f.mimetype.startsWith("audio/") ? "AUDIO" : f.mimetype === "application/pdf" ? "DOCUMENT" : "FILE",
          filename: displayName(f.originalname),
          mimeType: f.mimetype,
          size: f.size,
          path: f.path,
        }))
      }
    },
    include: { mediaAssets: true }
  });

  await audit(undefined, "PUBLIC_REPORT", "Submission", submission.id, { type: submission.type, source: "public-portal" });
  processSubmission(submission.id, undefined).catch(err => console.error("processSubmission failed", err));

  res.status(201).json({ submission: { id: submission.id, status: submission.status, title: submission.title, createdAt: submission.createdAt } });
}));

submissionsRouter.post("/", requireAuth, upload.array("files", 6), asyncHandler(async (req, res) => {
  const body = parseSubmissionBody(req.body);
  const input = createSubmissionSchema.parse(body);
  const files = (req.files as Express.Multer.File[]) || [];

  const submission = await prisma.submission.create({
    data: {
      type: input.type,
      title: input.title,
      content: input.content,
      source: input.source || "web",
      status: "RECEIVED",
      latitude: input.location?.lat,
      longitude: input.location?.lng,
      locationLabel: input.location?.label,
      metadata: (input.metadata as any) || undefined,
      createdById: req.user!.id,
      mediaAssets: {
        create: files.map(f => ({
          kind: f.mimetype.startsWith("image/") ? "IMAGE" : f.mimetype.startsWith("audio/") ? "AUDIO" : f.mimetype === "application/pdf" ? "DOCUMENT" : "FILE",
          filename: displayName(f.originalname),
          mimeType: f.mimetype,
          size: f.size,
          path: f.path,
        }))
      }
    },
    include: { mediaAssets: true }
  });

  await audit(req.user!.id, "CREATE", "Submission", submission.id, { type: submission.type });
  // process async
  processSubmission(submission.id, req.user!.id).catch(err => console.error("processSubmission failed", err));

  res.status(201).json({ submission });
}));

submissionsRouter.get("/", requireAuth, asyncHandler(async (req, res) => {
  const status = req.query.status as string | undefined;
  const submissions = await prisma.submission.findMany({
    where: status ? { status: status as any } : undefined,
    include: { mediaAssets: true, incident: { select: { id: true, type: true, severity: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  res.json({ submissions });
}));

submissionsRouter.get("/:id", requireAuth, asyncHandler(async (req, res) => {
  const submission = await prisma.submission.findUnique({
    where: { id: String(req.params.id) },
    include: { mediaAssets: true, evidences: true, incident: true, createdBy: { select: { id: true, name: true, email: true } } }
  });
  if (!submission) throw new HttpError(404, "Submission not found");
  res.json({ submission });
}));
