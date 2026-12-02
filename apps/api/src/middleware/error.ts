import { NextFunction, Request, Response } from "express";
import { HttpError } from "../shared/httpError";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = err instanceof HttpError ? err.status : 500;
  const message = err?.message || "Internal server error";
  if (status >= 500) console.error(err);
  res.status(status).json({ error: message, details: err?.details });
}
