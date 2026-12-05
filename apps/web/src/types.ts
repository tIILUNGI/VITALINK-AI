export type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INFO";
export type SubmissionStatus = "RECEIVED" | "ANALYZING" | "NEEDS_VERIFICATION" | "PENDING_APPROVAL" | "VERIFIED" | "REJECTED" | "RESOLVED" | "CLOSED";
export type ActionStatus = "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "ASSIGNED" | "IN_PROGRESS" | "COMPLETED";

export interface Submission {
  id: string;
  type: string;
  title?: string;
  content?: string;
  status: SubmissionStatus | string;
  source?: string;
  createdAt: string;
  incident?: { type?: string } | null;
  locationLabel?: string | null;
}

export interface Twin {
  id: string;
  name: string;
  type: string;
  status: string;
  severity: Severity | string;
  description?: string;
  locationLabel?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt?: string;
  currentState?: Record<string, unknown>;
  _count?: { events?: number; actions?: number };
  assessments?: Array<Record<string, unknown>>;
  evidences?: Array<Record<string, unknown>>;
  actions?: ActionItem[];
  timeline?: Array<{ id: string; eventType: string; title: string; provenance?: string; createdAt: string }>;
}

export interface ActionItem {
  id: string;
  title: string;
  description?: string;
  status: ActionStatus | string;
  priority?: string;
  targetOrganizationType?: string | null;
  requiresHumanApproval?: boolean;
  createdAt?: string;
  twin?: { id: string; name: string } | null;
}

export interface DashboardData {
  received?: number;
  verified?: number;
  pending?: number;
  inProgress?: number;
  resolved?: number;
  avgProcessingMs?: number;
  avgResponseMs?: number;
  byType?: Record<string, number>;
  bySeverity?: Record<string, number>;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  targetRole?: string | null;
  createdAt: string;
}
