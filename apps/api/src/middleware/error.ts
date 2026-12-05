import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../shared/httpError";
import { env } from "../config/env";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
    });
  }

  const status = err instanceof HttpError ? err.status : 500;
  const isProduction = env.nodeEnv === "production";
  const message = status >= 500 && isProduction ? "Internal server error" : err?.message || "Internal server error";

  if (status >= 500) console.error(err);
  return res.status(status).json({ error: message, details: err instanceof HttpError ? err.details : undefined });
}
