import http from "http";
import { app } from "./app";
import { env } from "./config/env";
import { initWebsocket } from "./websocket/hub";
import { prisma } from "./database/prisma";

const server = http.createServer(app);
initWebsocket(server);

server.listen(env.port, () => {
  console.log(`VITALINK API listening on http://localhost:${env.port}`);
});

process.on("SIGINT", async () => { await prisma.$disconnect(); process.exit(0); });
process.on("SIGTERM", async () => { await prisma.$disconnect(); process.exit(0); });
