import { PrismaClient, RoleName, SubmissionStatus, SubmissionType, TwinType, TwinStatus, IncidentType, Severity, ActionStatus, Provenance } from "@prisma/client";
import { hashPassword } from "../shared/auth";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hashPassword("demo1234");

  const [redCross, civilProt, socialSvc, hospital] = await Promise.all([
    prisma.organization.upsert({ where: { id: "org-redcross" }, update: {}, create: { id: "org-redcross", name: "Cruz Vermelha Local", type: "NGO", area: "Emergency Response" } }),
    prisma.organization.upsert({ where: { id: "org-civil" }, update: {}, create: { id: "org-civil", name: "Proteção Civil Municipal", type: "Civil Protection", area: "Disaster Response" } }),
    prisma.organization.upsert({ where: { id: "org-social" }, update: {}, create: { id: "org-social", name: "Serviços de Ação Social", type: "Social Services", area: "Social Assistance" } }),
    prisma.organization.upsert({ where: { id: "org-hospital" }, update: {}, create: { id: "org-hospital", name: "Hospital Central", type: "Healthcare", area: "Medical Emergency" } }),
  ]);

  const admin = await prisma.user.upsert({ where: { email: "admin@vitalink.ai" }, update: {}, create: { email: "admin@vitalink.ai", name: "Admin VITALINK", passwordHash, role: RoleName.ADMIN } });
  const operator = await prisma.user.upsert({ where: { email: "operator@vitalink.ai" }, update: {}, create: { email: "operator@vitalink.ai", name: "Operador de Emergência", passwordHash, role: RoleName.OPERATOR, organizationId: civilProt.id } });
  await prisma.user.upsert({ where: { email: "institution@vitalink.ai" }, update: {}, create: { email: "institution@vitalink.ai", name: "Gestor Institucional", passwordHash, role: RoleName.INSTITUTION, organizationId: socialSvc.id } });

  // Scenario A - Medical Emergency
  const incA = await prisma.incident.upsert({
    where: { id: "inc-medical-001" }, update: {},
    create: {
      id: "inc-medical-001", type: IncidentType.MEDICAL_EMERGENCY, title: "Colisão rodoviária com ferido",
      description: "Relato de voz indica colisão entre mota e viatura ligeira. Uma pessoa ferida, consciente mas com dor no membro inferior. Localização reportada próximo à Avenida da Independência.",
      status: SubmissionStatus.PENDING_APPROVAL, severity: Severity.CRITICAL,
      latitude: -8.8383, longitude: 13.2344, locationLabel: "Avenida da Independência, Luanda",
    }
  });
  const twinA = await prisma.digitalTwin.upsert({
    where: { id: "twin-medical-001" }, update: {},
    create: {
      id: "twin-medical-001", type: TwinType.INCIDENT, name: "Incident Twin - Colisão rodoviária", description: incA.description,
      status: TwinStatus.ACTIVE, severity: Severity.CRITICAL, latitude: -8.8383, longitude: 13.2344, locationLabel: "Avenida da Independência, Luanda",
      incidentId: incA.id, currentState: { urgencyScore: 92, confidence: 0.78, missingInformation: ["Número exato de vítimas", "Estado de consciência confirmado por profissional"], contradictions: [] }
    }
  });
  await prisma.submission.upsert({
    where: { id: "sub-medical-001" }, update: {},
    create: {
      id: "sub-medical-001", type: SubmissionType.VOICE, title: "Relato de voz - acidente rodoviário",
      content: "Há um acidente na Avenida da Independência, perto do cruzamento principal. Uma mota bateu num carro. O condutor da mota está no chão, parece ferido na perna, mas está a falar. Precisamos de ambulância rápido.",
      source: "mobile-app", status: SubmissionStatus.PENDING_APPROVAL, latitude: -8.8383, longitude: 13.2344, locationLabel: "Avenida da Independência, Luanda",
      createdById: operator.id, incidentId: incA.id,
      aiResult: { summary: "Possível colisão rodoviária com ferido. Urgência alta.", incidentType: "MEDICAL_EMERGENCY", severity: "CRITICAL", urgencyScore: 92, confidence: 0.78, provenance: "AI_INFERRED" }
    }
  });
  await prisma.evidence.upsert({ where: { id: "ev-medical-001" }, update: {}, create: { id: "ev-medical-001", submissionId: "sub-medical-001", twinId: twinA.id, incidentId: incA.id, kind: "VOICE", source: "citizen-report", summary: "Transcrição indica colisão e ferido com dor no membro inferior.", provenance: Provenance.AI_INFERRED, confidence: 0.78 } });
  await prisma.assessment.upsert({ where: { id: "as-medical-001" }, update: {}, create: { id: "as-medical-001", incidentId: incA.id, twinId: twinA.id, severity: Severity.CRITICAL, urgencyScore: 92, impactScore: 80, confidence: 0.78, rationale: "Relato indica ferido em via pública com possível trauma.", missingInformation: ["Número exato de vítimas", "Avaliação clínica no local"], contradictions: [], recommendations: [{ title: "Acionar ambulância", requiresHumanApproval: true }] } });
  await prisma.action.upsert({ where: { id: "act-medical-001" }, update: {}, create: { id: "act-medical-001", twinId: twinA.id, incidentId: incA.id, title: "Despachar ambulância e equipa médica", description: "Enviar ambulância do Hospital Central para Avenida da Independência. Confirmar número de vítimas no local.", priority: Severity.CRITICAL, status: ActionStatus.PENDING_APPROVAL, targetOrganizationType: "Healthcare", requiresHumanApproval: true, rationale: "Potencial trauma com necessidade de resposta imediata." } });
  await prisma.twinEvent.upsert({ where: { id: "evt-medical-001" }, update: {}, create: { id: "evt-medical-001", twinId: twinA.id, eventType: "TWIN_CREATED", title: "Gémeo Digital criado a partir de relato de voz", details: { submissionId: "sub-medical-001" }, provenance: Provenance.AI_INFERRED } });

  // Scenario B - Flood
  const incB = await prisma.incident.upsert({
    where: { id: "inc-flood-001" }, update: {},
    create: {
      id: "inc-flood-001", type: IncidentType.FLOOD, title: "Inundação em bairro residencial",
      description: "Múltiplos relatos e fotografias indicam acumulação de água em zona residencial após chuva intensa. Possíveis vias bloqueadas e habitações afetadas.",
      status: SubmissionStatus.NEEDS_VERIFICATION, severity: Severity.HIGH,
      latitude: -8.917, longitude: 13.187, locationLabel: "Bairro Sambizanga, Luanda"
    }
  });
  const twinB = await prisma.digitalTwin.upsert({
    where: { id: "twin-flood-001" }, update: {},
    create: {
      id: "twin-flood-001", type: TwinType.INCIDENT, name: "Incident Twin - Inundação Sambizanga", description: incB.description,
      status: TwinStatus.MONITORING, severity: Severity.HIGH, latitude: -8.917, longitude: 13.187, locationLabel: "Bairro Sambizanga, Luanda",
      incidentId: incB.id, currentState: { urgencyScore: 78, confidence: 0.72, missingInformation: ["Número de habitações afetadas", "Nível da água"], contradictions: ["Relato A indica rua totalmente bloqueada; Relato B indica passagem parcial"] }
    }
  });
  await prisma.submission.upsert({ where: { id: "sub-flood-001" }, update: {}, create: { id: "sub-flood-001", type: SubmissionType.REPORT, title: "Relato comunitário - rua alagada", content: "A rua principal do bairro está completamente alagada, carros não conseguem passar. A água está a entrar em algumas casas.", source: "community", status: SubmissionStatus.NEEDS_VERIFICATION, latitude: -8.9165, longitude: 13.1868, locationLabel: "Sambizanga", createdById: operator.id, incidentId: incB.id } });
  await prisma.submission.upsert({ where: { id: "sub-flood-002" }, update: {}, create: { id: "sub-flood-002", type: SubmissionType.IMAGE, title: "Fotografia - inundação", content: "Foto enviada por residente mostrando água acumulada na via.", source: "community", status: SubmissionStatus.NEEDS_VERIFICATION, latitude: -8.9172, longitude: 13.1873, locationLabel: "Sambizanga", createdById: operator.id, incidentId: incB.id } });
  await prisma.evidence.upsert({ where: { id: "ev-flood-001" }, update: {}, create: { id: "ev-flood-001", submissionId: "sub-flood-001", twinId: twinB.id, incidentId: incB.id, kind: "REPORT", source: "community-report", summary: "Relato comunitário de rua alagada e casas afetadas.", provenance: Provenance.REPORTED, confidence: 0.7 } });
  await prisma.evidence.upsert({ where: { id: "ev-flood-002" }, update: {}, create: { id: "ev-flood-002", submissionId: "sub-flood-002", twinId: twinB.id, incidentId: incB.id, kind: "IMAGE", source: "citizen-photo", summary: "Imagem indica acumulação de água em via urbana.", provenance: Provenance.AI_INFERRED, confidence: 0.74 } });
  await prisma.evidence.upsert({ where: { id: "ev-flood-003" }, update: {}, create: { id: "ev-flood-003", twinId: twinB.id, incidentId: incB.id, kind: "WEATHER", source: "weather-service", summary: "Previsão meteorológica: chuva intensa nas últimas 6 horas, risco de alagamento.", provenance: Provenance.VERIFIED, confidence: 0.9 } });
  await prisma.assessment.upsert({ where: { id: "as-flood-001" }, update: {}, create: { id: "as-flood-001", incidentId: incB.id, twinId: twinB.id, severity: Severity.HIGH, urgencyScore: 78, impactScore: 82, confidence: 0.72, rationale: "Correlações entre relatos, imagem e meteorologia indicam inundação com impacto residencial.", missingInformation: ["Número de habitações afetadas", "Nível exato da água"], contradictions: ["Relatos divergem sobre bloqueio total da via"], recommendations: [{ title: "Ativar proteção civil", requiresHumanApproval: true }] } });
  await prisma.action.upsert({ where: { id: "act-flood-001" }, update: {}, create: { id: "act-flood-001", twinId: twinB.id, incidentId: incB.id, title: "Ativar equipa de proteção civil", description: "Enviar equipa para avaliação no terreno, delimitar área afetada e preparar evacuação preventiva se necessário.", priority: Severity.HIGH, status: ActionStatus.PENDING_APPROVAL, targetOrganizationType: "Civil Protection", requiresHumanApproval: true, rationale: "Múltiplas evidências indicam inundação com risco para habitações." } });
  await prisma.twinEvent.upsert({ where: { id: "evt-flood-001" }, update: {}, create: { id: "evt-flood-001", twinId: twinB.id, eventType: "TWIN_CREATED", title: "Gémeo Digital criado para inundação", details: { submissions: ["sub-flood-001", "sub-flood-002"] }, provenance: Provenance.AI_INFERRED } });
  await prisma.twinEvent.upsert({ where: { id: "evt-flood-002" }, update: {}, create: { id: "evt-flood-002", twinId: twinB.id, eventType: "EVIDENCE_CORRELATED", title: "Evidência meteorológica correlacionada", details: { evidenceId: "ev-flood-003" }, provenance: Provenance.VERIFIED } });

  // Scenario C - Social Assistance
  const incC = await prisma.incident.upsert({
    where: { id: "inc-social-001" }, update: {},
    create: {
      id: "inc-social-001", type: IncidentType.SOCIAL_ASSISTANCE, title: "Pedido de assistência familiar",
      description: "Cidadão solicita apoio alimentar e habitacional. Documento de identificação fornecido; comprovativo de residência em falta.",
      status: SubmissionStatus.NEEDS_VERIFICATION, severity: Severity.MEDIUM,
      latitude: -8.8147, longitude: 13.2302, locationLabel: "Maianga, Luanda"
    }
  });
  const twinC = await prisma.digitalTwin.upsert({
    where: { id: "twin-social-001" }, update: {},
    create: {
      id: "twin-social-001", type: TwinType.BENEFICIARY, name: "Beneficiary Twin - Apoio familiar", description: incC.description,
      status: TwinStatus.ACTIVE, severity: Severity.MEDIUM, latitude: -8.8147, longitude: 13.2302, locationLabel: "Maianga, Luanda",
      incidentId: incC.id, currentState: { urgencyScore: 55, confidence: 0.81, missingInformation: ["Comprovativo de residência", "Contacto telefónico"], contradictions: [] }
    }
  });
  await prisma.submission.upsert({ where: { id: "sub-social-001" }, update: {}, create: { id: "sub-social-001", type: SubmissionType.DOCUMENT, title: "Pedido de assistência - documento e descrição", content: "Sou pai de três filhos e perdi o emprego há dois meses. Precisamos de apoio alimentar e ajuda com renda. Tenho bilhete de identidade, mas não tenho comprovativo de residência atualizado.", source: "service-center", status: SubmissionStatus.NEEDS_VERIFICATION, latitude: -8.8147, longitude: 13.2302, locationLabel: "Maianga, Luanda", createdById: operator.id, incidentId: incC.id } });
  await prisma.evidence.upsert({ where: { id: "ev-social-001" }, update: {}, create: { id: "ev-social-001", submissionId: "sub-social-001", twinId: twinC.id, incidentId: incC.id, kind: "DOCUMENT", source: "beneficiary-document", summary: "Documento de identificação recebido; pedido descreve necessidade alimentar e habitacional.", provenance: Provenance.REPORTED, confidence: 0.85 } });
  await prisma.assessment.upsert({ where: { id: "as-social-001" }, update: {}, create: { id: "as-social-001", incidentId: incC.id, twinId: twinC.id, severity: Severity.MEDIUM, urgencyScore: 55, impactScore: 65, confidence: 0.81, rationale: "Pedido de assistência legítimo com documentação parcial.", missingInformation: ["Comprovativo de residência", "Contacto telefónico"], contradictions: [], recommendations: [{ title: "Encaminhar para ação social", requiresHumanApproval: true }] } });
  await prisma.action.upsert({ where: { id: "act-social-001" }, update: {}, create: { id: "act-social-001", twinId: twinC.id, incidentId: incC.id, title: "Encaminhar para Serviços de Ação Social", description: "Criar processo de beneficiário, solicitar comprovativo de residência e agendar entrevista social.", priority: Severity.MEDIUM, status: ActionStatus.PENDING_APPROVAL, targetOrganizationType: "Social Services", requiresHumanApproval: true, rationale: "Necessidade identificada; documentação incompleta requer acompanhamento institucional." } });
  await prisma.twinEvent.upsert({ where: { id: "evt-social-001" }, update: {}, create: { id: "evt-social-001", twinId: twinC.id, eventType: "TWIN_CREATED", title: "Gémeo Digital de beneficiário criado", details: { submissionId: "sub-social-001" }, provenance: Provenance.AI_INFERRED } });

  await prisma.auditLog.create({ data: { userId: admin.id, action: "SEED", entity: "System", details: { scenarios: ["medical", "flood", "social"] } } });

  console.log("Seed completed. Users: admin@vitalink.ai / operator@vitalink.ai / institution@vitalink.ai (password: demo1234)");
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
