import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { AIProvider, AnalysisInput } from "./types";
import { AIAnalysisResult } from "@vitalink/shared-types";
import { env } from "../../config/env";

function safeJson(text: string): any {
  const cleaned = text.replace(/```json\n?|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
  return JSON.parse(cleaned);
}

export class GeminiProvider implements AIProvider {
  name = "gemini";
  private client: GoogleGenerativeAI;
  private modelName: string;

  constructor() {
    this.client = new GoogleGenerativeAI(env.geminiApiKey);
    this.modelName = env.geminiModel;
  }

  async analyze(input: AnalysisInput): Promise<AIAnalysisResult> {
    const model = this.client.getGenerativeModel({ model: this.modelName, generationConfig: { responseMimeType: "application/json" } as any });
    const prompt = `You are VITALINK AI, a multimodal social intelligence and emergency coordination system.
Analyze the input and return ONLY valid JSON matching this schema:
{
  "summary": string,
  "incidentType": "MEDICAL_EMERGENCY"|"FLOOD"|"FIRE"|"INFRASTRUCTURE"|"SOCIAL_ASSISTANCE"|"OTHER",
  "severity": "LOW"|"MEDIUM"|"HIGH"|"CRITICAL",
  "urgencyScore": number (0-100),
  "confidence": number (0-1),
  "entities": [{"type": string, "value": string, "confidence": number, "provenance": "AI_INFERRED"}],
  "location": {"lat": number, "lng": number, "label": string} | null,
  "missingInformation": [string],
  "contradictions": [string],
  "recommendations": [{"title": string, "description": string, "priority":"LOW"|"MEDIUM"|"HIGH"|"CRITICAL", "targetOrganizationType": string, "requiresHumanApproval": true, "rationale": string}],
  "structured": object
}
Rules: never invent verification; mark extracted facts as AI_INFERRED; flag missing/contradictory info; for emergencies prioritize safety and human approval; keep recommendations actionable.`;

    const parts: any[] = [{ text: prompt }, { text: `INPUT:\n${JSON.stringify({ type: input.type, title: input.title, content: input.content, location: input.location, metadata: input.metadata, media: (input.media || []).map(m => ({ kind: m.kind, mimeType: m.mimeType, extractedText: m.extractedText })) })}` }];

    for (const m of input.media || []) {
      if (!m.path || !fs.existsSync(m.path)) continue;
      if (m.mimeType.startsWith("image/") || m.mimeType.startsWith("audio/") || m.mimeType === "application/pdf") {
        const data = fs.readFileSync(m.path).toString("base64");
        parts.push({ inlineData: { data, mimeType: m.mimeType } });
      }
    }

    const result = await model.generateContent({ contents: [{ role: "user", parts }] });
    const text = result.response.text();
    const parsed = safeJson(text);
    return {
      summary: parsed.summary || "Analysis completed.",
      incidentType: parsed.incidentType || "OTHER",
      severity: parsed.severity || "MEDIUM",
      urgencyScore: Number(parsed.urgencyScore ?? 50),
      confidence: Number(parsed.confidence ?? 0.6),
      entities: Array.isArray(parsed.entities) ? parsed.entities : [],
      location: parsed.location || input.location,
      missingInformation: Array.isArray(parsed.missingInformation) ? parsed.missingInformation : [],
      contradictions: Array.isArray(parsed.contradictions) ? parsed.contradictions : [],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.map((r: any) => ({ ...r, requiresHumanApproval: true })) : [],
      structured: parsed.structured || {},
      provenance: "AI_INFERRED"
    };
  }
}
