import { Router } from "express";
import { asyncHandler } from "../../shared/asyncHandler";
import { requireAuth, requireRole } from "../../middleware/auth";
import { processSubmission } from "../../agents/pipeline";

export const aiRouter = Router();

aiRouter.post("/process/:id", requireAuth, requireRole("ADMIN", "OPERATOR"), asyncHandler(async (req, res) => {
  const result = await processSubmission(String(req.params.id), req.user!.id);
  res.json({ result });
}));
