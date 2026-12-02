import { prisma } from "../database/prisma";
import { getAIProvider } from "../integrations/ai";
import { broadcast } from "../websocket/hub";
import { audit } from "../shared/audit";
import { Prisma, Provenance, Severity, SubmissionStatus, TwinStatus, TwinType, ActionStatus, IncidentType } from "@prisma/client";

function mapIncidentType(t: string): IncidentType {
  const allowed = ["MEDICAL_EMERGENCY","FLOOD","FIRE","INFRASTRUCTURE","SOCIAL_ASSISTANCE","OTHER"];
  return (allowed.includes(t) ? t : "OTHER") as IncidentType;
}
function mapSeverity(s: string): Severity {
  const allowed = ["LOW","MEDIUM","HIGH","CRITICAL"];
  return (allowed.includes(s) ? s : "MEDIUM") as Severity;
}

async function findPossibleDuplicate(type: IncidentType, lat?: number | null, lng?: number | null) {
  if (lat == null || lng == null) return null;
  const recent = await prisma.incident.findMany({
    where: { type, status: { notIn: ["RESOLVED","CLOSED","REJECTED"] }, latitude: { not: null }, longitude: { not: null } },
    orderBy: { createdAt: "desc" }, take: 20,
  });
  return recent.find(i => i.latitude != null && i.longitude != null && Math.abs(i.latitude - lat) < 0.02 && Math.abs(i.longitude - lng) < 0.02) || null;
}

export async function processSubmission(submissionId: string, userId?: string) {
  const submission = await prisma.submission.findUnique({ where: { id: submissionId }, include: { mediaAssets: true } });
  if (!submission) throw new Error("Submission not found");

  await prisma.submission.update({ where: { id: submissionId }, data: { status: SubmissionStatus.ANALYZING } });
  broadcast("submission.status", { id: submissionId, status: "ANALYZING" });

  const provider = getAIProvider();
  let analysis;
  try {
    analysis = await provider.analyze({
      type: submission.type,
      title: submission.title || undefined,
      content: submission.content || undefined,
      location: submission.latitude != null && submission.longitude != null ? { lat: submission.latitude, lng: submission.longitude, label: submission.locationLabel || undefined } : undefined,
      media: submission.mediaAssets.map(m => ({ kind: m.kind, mimeType: m.mimeType, path: m.path, extractedText: m.extractedText || undefined })),
      metadata: (submission.metadata as Record<string, unknown>) || undefined,
    });
  } catch (e: any) {
    // fallback to deterministic provider on error
    const { FallbackProvider } = await import("../integrations/ai/fallbackProvider");
    analysis = await new FallbackProvider().analyze({
      type: submission.type, title: submission.title || undefined, content: submission.content || undefined,
      location: submission.latitude != null && submission.longitude != null ? { lat: submission.latitude, lng: submission.longitude, label: submission.locationLabel || undefined } : undefined,
      media: submission.mediaAssets.map(m => ({ kind: m.kind, mimeType: m.mimeType, path: m.path, extractedText: m.extractedText || undefined })),
      metadata: (submission.metadata as Record<string, unknown>) || undefined,
    });
    analysis.structured = { ...(analysis.structured || {}), providerError: String(e?.message || e) };
  }

  const incidentType = mapIncidentType(analysis.incidentType);
  const severity = mapSeverity(analysis.severity);
  const lat = analysis.location?.lat ?? submission.latitude;
  const lng = analysis.location?.lng ?? submission.longitude;
  const locationLabel = analysis.location?.label ?? submission.locationLabel;

  const duplicate = await findPossibleDuplicate(incidentType, lat, lng);
  let incident = duplicate;
  if (!incident) {
    incident = await prisma.incident.create({
      data: {
        type: incidentType,
        title: submission.title || analysis.summary.slice(0, 80) || `${incidentType} incident`,
        description: analysis.summary,
        status: SubmissionStatus.NEEDS_VERIFICATION,
        severity,
        latitude: lat, longitude: lng, locationLabel,
      }
    });
  } else {
    incident = await prisma.incident.update({
      where: { id: incident.id },
      data: { description: `${incident.description}\n\nUpdate: ${analysis.summary}`.slice(0, 4000), severity, status: SubmissionStatus.NEEDS_VERIFICATION }
    });
  }

  let twin = await prisma.digitalTwin.findFirst({ where: { incidentId: incident.id } });
  if (!twin) {
    twin = await prisma.digitalTwin.create({
      data: {
        type: incidentType === "SOCIAL_ASSISTANCE" ? TwinType.BENEFICIARY : TwinType.INCIDENT,
        name: incident.title,
        description: analysis.summary,
        status: TwinStatus.ACTIVE,
        severity,
        latitude: lat, longitude: lng, locationLabel,
        incidentId: incident.id,
        currentState: { incidentType, urgencyScore: analysis.urgencyScore, confidence: analysis.confidence, missingInformation: analysis.missingInformation, contradictions: analysis.contradictions } as any,
      }
    });
  } else {
    twin = await prisma.digitalTwin.update({
      where: { id: twin.id },
      data: {
        severity, latitude: lat, longitude: lng, locationLabel,
        description: analysis.summary,
        currentState: { incidentType, urgencyScore: analysis.urgencyScore, confidence: analysis.confidence, missingInformation: analysis.missingInformation, contradictions: analysis.contradictions, lastUpdate: new Date().toISOString() } as any,
      }
    });
  }

  await prisma.submission.update({ where: { id: submissionId }, data: { status: SubmissionStatus.NEEDS_VERIFICATION, incidentId: incident.id, aiResult: analysis as any, latitude: lat, longitude: lng, locationLabel } });

  const evidence = await prisma.evidence.create({
    data: {
      submissionId, twinId: twin.id, incidentId: incident.id,
      kind: submission.type, source: submission.source || "user-submission",
      summary: analysis.summary, provenance: Provenance.AI_INFERRED, confidence: analysis.confidence,
      metadata: { entities: analysis.entities, provider: analysis.structured?.provider || provider.name } as any,
    }
  });

  await prisma.twinEvent.create({
    data: {
      twinId: twin.id,
      eventType: duplicate ? "EVIDENCE_CORRELATED" : "TWIN_CREATED",
      title: duplicate ? "New evidence correlated to existing incident" : "Digital Twin created",
      details: { submissionId, evidenceId: evidence.id, analysisSummary: analysis.summary, duplicateOf: duplicate?.id } as any,
      provenance: Provenance.AI_INFERRED,
    }
  });

  const assessment = await prisma.assessment.create({
    data: {
      incidentId: incident.id, twinId: twin.id, severity,
      urgencyScore: Math.max(0, Math.min(100, Math.round(analysis.urgencyScore))),
      impactScore: Math.max(0, Math.min(100, Math.round(analysis.urgencyScore * 0.8))),
      confidence: analysis.confidence,
      rationale: analysis.recommendations[0]?.rationale || analysis.summary,
      missingInformation: analysis.missingInformation as any,
      contradictions: analysis.contradictions as any,
      recommendations: analysis.recommendations as any,
    }
  });

  for (const rec of analysis.recommendations) {
    await prisma.action.create({
      data: {
        twinId: twin.id, incidentId: incident.id,
        title: rec.title, description: rec.description,
        priority: mapSeverity(rec.priority), status: ActionStatus.PENDING_APPROVAL,
        targetOrganizationType: rec.targetOrganizationType,
        requiresHumanApproval: true, rationale: rec.rationale,
      }
    });
  }

  await prisma.notification.create({
    data: { type: "ANALYSIS_COMPLETE", title: `New ${incidentType} case`, message: analysis.summary.slice(0, 200), targetRole: "OPERATOR", metadata: { twinId: twin.id, incidentId: incident.id, submissionId } as any }
  });

  await audit(userId, "AI_PROCESS", "Submission", submissionId, { incidentId: incident.id, twinId: twin.id, provider: provider.name, duplicate: !!duplicate });
  broadcast("twin.updated", { twinId: twin.id, incidentId: incident.id, submissionId });
  broadcast("submission.status", { id: submissionId, status: "NEEDS_VERIFICATION" });

  return { submissionId, incidentId: incident.id, twinId: twin.id, assessmentId: assessment.id, analysis, duplicateOf: duplicate?.id };
}
