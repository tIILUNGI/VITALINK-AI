import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4)
});

export const registerSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128)
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

export const forgotPasswordSchema = z.object({
  email: z.string().email()
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(8).max(128),
  confirmPassword: z.string().min(8).max(128)
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

export const geoPointSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  label: z.string().optional()
});

export const createSubmissionSchema = z.object({
  type: z.enum(["TEXT", "VOICE", "IMAGE", "DOCUMENT", "LOCATION", "NEWS", "WEATHER", "REPORT", "MIXED"]),
  title: z.string().min(1).max(200).optional(),
  content: z.string().max(20000).optional(),
  location: geoPointSchema.optional(),
  source: z.string().max(200).optional(),
  metadata: z.record(z.unknown()).optional()
});

export const createActionSchema = z.object({
  twinId: z.string().uuid().optional(),
  incidentId: z.string().uuid().optional(),
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
  targetOrganizationType: z.string().optional(),
  requiresHumanApproval: z.boolean().default(true)
});

export const verificationSchema = z.object({
  twinId: z.string().uuid(),
  evidenceId: z.string().uuid().optional(),
  status: z.enum(["REPORTED", "AI_INFERRED", "VERIFIED", "HUMAN_CONFIRMED"]),
  notes: z.string().max(5000).optional()
});

export const actionStatusSchema = z.object({
  status: z.enum(["PROPOSED", "PENDING_APPROVAL", "APPROVED", "REJECTED", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"]),
  note: z.string().max(2000).optional()
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type CreateSubmissionInput = z.infer<typeof createSubmissionSchema>;
export type CreateActionInput = z.infer<typeof createActionSchema>;
