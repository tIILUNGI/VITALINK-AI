import express from "express";
import cors from "cors";
import path from "path";
import { env } from "./config/env";
import { errorHandler } from "./middleware/error";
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
app.use(cors({ origin: env.webOrigin, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(env.storageLocalPath));

app.get("/health", (_req, res) => res.json({ ok: true, service: "vitalink-api" }));

const api = express.Router();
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
app.use(errorHandler);
