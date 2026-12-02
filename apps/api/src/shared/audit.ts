import { prisma } from "../database/prisma";

export async function audit(userId: string | undefined, action: string, entity: string, entityId?: string, details?: unknown) {
  try {
    await prisma.auditLog.create({ data: { userId, action, entity, entityId, details: details as any } });
  } catch (e) {
    console.error("audit log failed", e);
  }
}
