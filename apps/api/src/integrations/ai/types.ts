import { AIAnalysisResult } from "@vitalink/shared-types";

export interface AnalysisInput {
  type: string;
  title?: string;
  content?: string;
  location?: { lat: number; lng: number; label?: string };
  media?: Array<{ kind: string; mimeType: string; path: string; extractedText?: string }>;
  metadata?: Record<string, unknown>;
}

export interface AIProvider {
  name: string;
  analyze(input: AnalysisInput): Promise<AIAnalysisResult>;
}
