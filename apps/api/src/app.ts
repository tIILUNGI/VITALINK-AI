import express from "express";
import cors from "cors";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error";
import { rateLimit, securityHeaders } from "./middleware/security";
import { authRouter } from "./modules/auth/routes";
import { dashboardRouter } from "./modules/dashboard/routes";
import { submissionsRouter } from "./modules/submissions/routes";
import { incidentsRouter } from "./modules/incidents/routes";
import { twinsRouter } from "./modules/twins/routes";
import { verificationsRouter } from "./modules/verifications/routes";
import { actionsRouter } from "./modules/actions/routes";
import { auditRouter } from "./modules/audit/routes";
import { aiRouter } from "./modules/ai/routes";
import { notificationsRouter } from "./modules/notifications/routes";
import { settingsRouter } from "./modules/settings/routes";
import { ensureStorage } from "./integrations/storage/localStorage";

ensureStorage();

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(securityHeaders);
app.use(cors({
  origin: env.webOrigin.split(",").map((origin) => origin.trim()).filter(Boolean),
  credentials: true,
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400,
}));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use("/uploads", express.static(env.storageLocalPath, { dotfiles: "deny", maxAge: "1h" }));

app.get("/health", (_req, res) => res.json({ ok: true, service: "vitalink-api" }));

const api = express.Router();
api.use(rateLimit({ keyPrefix: "api", windowMs: 5 * 60 * 1000, max: 600 }));
api.use("/auth", authRouter);
api.use("/dashboard", dashboardRouter);
api.use("/submissions", submissionsRouter);
api.use("/incidents", incidentsRouter);
api.use("/twins", twinsRouter);
api.use("/verifications", verificationsRouter);
api.use("/actions", actionsRouter);
api.use("/audit-logs", auditRouter);
api.use("/ai", aiRouter);
api.use("/notifications", notificationsRouter);
api.use("/settings", settingsRouter);

app.use("/api/v1", api);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorHandler);
