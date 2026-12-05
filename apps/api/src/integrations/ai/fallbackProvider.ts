import { AIProvider, AnalysisInput } from "./types";
import { AIAnalysisResult, ExtractedEntity, RecommendedAction } from "@vitalink/shared-types";

function includesAny(text: string, words: string[]) {
  const t = text.toLowerCase();
  return words.some(w => t.includes(w));
}

export class FallbackProvider implements AIProvider {
  name = "fallback";

  async analyze(input: AnalysisInput): Promise<AIAnalysisResult> {
    const text = [input.title, input.content, ...(input.media || []).map(m => m.extractedText || ""), JSON.stringify(input.metadata || {})]
      .filter(Boolean).join("\n").toLowerCase();

    let incidentType: AIAnalysisResult["incidentType"] = "OTHER";
    if (includesAny(text, ["acidente", "ferido", "ambul", "colisão", "collision", "injured", "accident", "emergency", "trauma"])) incidentType = "MEDICAL_EMERGENCY";
    if (includesAny(text, ["inund", "cheia", "flood", "chuva", "storm", "tempestade", "rio transbord"])) incidentType = "FLOOD";
    if (includesAny(text, ["incênd", "fire", "fogo"])) incidentType = "FIRE";
    if (includesAny(text, ["assist", "benef", "família", "family", "documento", "subsid", "abrigo", "alimenta"])) incidentType = "SOCIAL_ASSISTANCE";

    const severity: AIAnalysisResult["severity"] =
      includesAny(text, ["crític", "critical", "grave", "severe", "inconsciente", "unconscious", "desaparecid", "missing", "vida", "life-threatening"]) ? "CRITICAL" :
      includesAny(text, ["urgente", "alto", "high", "ferido", "flood", "inund"]) ? "HIGH" :
      includesAny(text, ["moderad", "medium", "assist", "necessidade"]) ? "MEDIUM" : "LOW";

    const urgencyScore = severity === "CRITICAL" ? 95 : severity === "HIGH" ? 75 : severity === "MEDIUM" ? 50 : 25;
    const entities: ExtractedEntity[] = [];
    const locationMatch = text.match(/(-?\d{1,2}\.\d+)[,\s]+(-?\d{1,3}\.\d+)/);
    const location = input.location || (locationMatch ? { lat: Number(locationMatch[1]), lng: Number(locationMatch[2]), label: "Extracted from content" } : undefined);
    if (location) entities.push({ type: "location", value: location.label || `${location.lat},${location.lng}`, confidence: 0.7, provenance: "AI_INFERRED" });

    const missingInformation: string[] = [];
    if (!location) missingInformation.push("Localização precisa não confirmada");
    if (incidentType === "MEDICAL_EMERGENCY" && !includesAny(text, ["número", "number", "vítima", "victim"])) missingInformation.push("Número de vítimas não especificado");
    if (incidentType === "SOCIAL_ASSISTANCE" && !includesAny(text, ["contacto", "telefone", "phone", "email"])) missingInformation.push("Contacto do beneficiário em falta");
    if (includesAny(text, ["talvez", "maybe", "possível", "unclear"])) missingInformation.push("Informação com incerteza reportada pelo utilizador");

    const recommendations: RecommendedAction[] = [];
    if (incidentType === "MEDICAL_EMERGENCY") {
      recommendations.push({ title: "Acionar resposta médica de emergência", description: "Notificar serviços de emergência e equipa médica mais próxima para avaliação no local.", priority: "CRITICAL", targetOrganizationType: "Emergency Services", requiresHumanApproval: true, rationale: "Relato indica potencial emergência médica com risco à vida." });
    } else if (incidentType === "FLOOD") {
      recommendations.push({ title: "Ativar protocolo de proteção civil", description: "Alertar proteção civil, avaliar zonas afetadas e preparar recursos de evacuação.", priority: "HIGH", targetOrganizationType: "Civil Protection", requiresHumanApproval: true, rationale: "Indícios de inundação exigem coordenação e avaliação de risco geográfico." });
    } else if (incidentType === "SOCIAL_ASSISTANCE") {
      recommendations.push({ title: "Encaminhar para assistência social", description: "Criar processo de beneficiário, solicitar documentos em falta e encaminhar para instituição competente.", priority: "MEDIUM", targetOrganizationType: "Social Services", requiresHumanApproval: true, rationale: "Pedido de assistência identificado; requer validação documental e encaminhamento." });
    } else {
      recommendations.push({ title: "Rever e classificar manualmente", description: "Operador deve validar a submissão e definir a resposta apropriada.", priority: "MEDIUM", targetOrganizationType: "Operations", requiresHumanApproval: true, rationale: "Classificação automática inconclusiva." });
    }

    return {
      summary: input.content?.slice(0, 280) || `Submissão ${input.type} recebida e analisada pelo motor de fallback.`,
      incidentType,
      severity,
      urgencyScore,
      confidence: 0.55,
      entities,
      location,
      missingInformation,
      contradictions: [],
      recommendations,
      structured: { provider: "fallback", inputType: input.type, extractedTextPresent: (input.media || []).some(m => !!m.extractedText) },
      provenance: "AI_INFERRED"
    };
  }
}
