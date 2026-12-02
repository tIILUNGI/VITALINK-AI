export type RoleName = "ADMIN" | "OPERATOR" | "INSTITUTION" | "COMMUNITY" | "VIEWER";

export type SubmissionType = "TEXT" | "VOICE" | "IMAGE" | "DOCUMENT" | "LOCATION" | "NEWS" | "WEATHER" | "REPORT" | "MIXED";
export type SubmissionStatus = "RECEIVED" | "ANALYZING" | "NEEDS_VERIFICATION" | "PENDING_APPROVAL" | "APPROVED" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "REJECTED" | "CLOSED";

export type Provenance = "REPORTED" | "AI_INFERRED" | "VERIFIED" | "HUMAN_CONFIRMED";
export type TwinType = "INCIDENT" | "COMMUNITY" | "RESOURCE" | "BENEFICIARY";
export type TwinStatus = "ACTIVE" | "MONITORING" | "RESOLVED" | "ARCHIVED";
export type IncidentType = "MEDICAL_EMERGENCY" | "FLOOD" | "FIRE" | "INFRASTRUCTURE" | "SOCIAL_ASSISTANCE" | "OTHER";
export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type ActionStatus = "PROPOSED" | "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export interface GeoPoint {
  lat: number;
  lng: number;
  label?: string;
}

export interface ExtractedEntity {
  type: string;
  value: string;
  confidence: number;
  provenance: Provenance;
}

export interface EvidenceItem {
  id?: string;
  source: string;
  kind: "TEXT" | "AUDIO" | "IMAGE" | "DOCUMENT" | "WEATHER" | "NEWS" | "LOCATION" | "SYSTEM";
  summary: string;
  provenance: Provenance;
  confidence?: number;
  uri?: string;
  metadata?: Record<string, unknown>;
}

export interface RiskAssessment {
  severity: Severity;
  urgencyScore: number; // 0-100
  impactScore: number; // 0-100
  confidence: number; // 0-1
  rationale: string;
  missingInformation: string[];
  contradictions: string[];
}

export interface RecommendedAction {
  title: string;
  description: string;
  priority: Severity;
  targetOrganizationType?: string;
  requiresHumanApproval: boolean;
  rationale: string;
}

export interface AIAnalysisResult {
  summary: string;
  incidentType: IncidentType;
  severity: Severity;
  urgencyScore: number;
  confidence: number;
  entities: ExtractedEntity[];
  location?: GeoPoint;
  missingInformation: string[];
  contradictions: string[];
  recommendations: RecommendedAction[];
  structured: Record<string, unknown>;
  provenance: Provenance;
}

export interface DashboardMetrics {
  received: number;
  verified: number;
  pending: number;
  inProgress: number;
  resolved: number;
  avgProcessingMs: number;
  avgResponseMs: number;
  byType: Record<string, number>;
  bySeverity: Record<string, number>;
}
