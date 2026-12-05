// Frontend-only demo backend.
//
// The public deployment on Vercel serves only the static web app, so `/api/v1`
// is not available. This module provides a deterministic, in-browser fallback
// with realistic data so every screen (login, dashboard, intake, report portal,
// twins, actions, audit and settings) remains fully usable without a server.
//
// The real API is always preferred. This fallback only activates when:
//   - VITE_DEMO_MODE is "true";
//   - the app is served from a static hosting domain (Vercel, Netlify, Pages);
//   - a request fails at the network level or returns a non-JSON/404 response.
//
// Demo state lives in localStorage and is scoped to the browser.

const STATE_KEY = "vitalink_demo_state_v1";
const USERS_KEY = "vitalink_demo_users_v1";
const DEMO_PASSWORD = "demo1234";

type DemoUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  organizationId?: string | null;
  avatarUrl?: string | null;
  passwordHash?: string;
  demo?: boolean;
};

const BASE_USERS: DemoUser[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    email: "admin@vitalink.ai",
    name: "Administrador VITALINK",
    role: "ADMIN",
    organizationId: "VITALINK AI",
    avatarUrl: null,
    demo: true,
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    email: "operator@vitalink.ai",
    name: "Operador de Emergência",
    role: "OPERATOR",
    organizationId: "Proteção Civil de Luanda",
    avatarUrl: null,
    demo: true,
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    email: "institution@vitalink.ai",
    name: "Instituição Parceira",
    role: "INSTITUTION",
    organizationId: "Hospital Central de Luanda",
    avatarUrl: null,
    demo: true,
  },
];

function isoDaysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - days * 86400000 - hours * 3600000).toISOString();
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

type DemoState = {
  submissions: any[];
  twins: any[];
  actions: any[];
  notifications: any[];
  settings: Array<{ key: string; value: any; category: string }>;
  audit: any[];
};

function seedState(): DemoState {
  const submissions = [
    {
      id: "sub-001",
      type: "VOICE",
      title: "Relato de voz: acidente rodoviário",
      content:
        "Há um acidente na Avenida da Independência, perto do cruzamento principal. Uma mota bateu num carro. O condutor da mota está no chão, parece ferido na perna, mas está a falar. Precisamos de ambulância rápido.",
      status: "ANALYZING",
      source: "public-portal",
      createdAt: isoDaysAgo(0, 2),
      incident: { type: "MEDICAL_EMERGENCY" },
      locationLabel: "Avenida da Independência, Luanda",
    },
    {
      id: "sub-002",
      type: "REPORT",
      title: "Relato comunitário: inundação no Sambizanga",
      content:
        "Chuva forte desde a madrugada. A rua principal do bairro Sambizanga está alagada e a água está a entrar nas casas. Alguns carros ficaram presos.",
      status: "NEEDS_VERIFICATION",
      source: "public-portal",
      createdAt: isoDaysAgo(0, 8),
      incident: { type: "FLOOD" },
      locationLabel: "Bairro Sambizanga, Luanda",
    },
    {
      id: "sub-003",
      type: "DOCUMENT",
      title: "Pedido de assistência social",
      content:
        "Sou pai de três filhos e perdi o emprego há dois meses. Preciso de apoio alimentar e ajuda com renda. Tenho bilhete de identidade, mas não tenho comprovativo de residência atualizado.",
      status: "RECEIVED",
      source: "web-intake",
      createdAt: isoDaysAgo(1, 1),
      incident: { type: "SOCIAL_ASSISTANCE" },
      locationLabel: "Maianga, Luanda",
    },
    {
      id: "sub-004",
      type: "TEXT",
      title: "Falha de energia no mercado municipal",
      content:
        "O mercado está sem energia desde as 18h. Os comerciantes usam velas e há risco de incêndio. Já contactámos a empresa de eletricidade.",
      status: "RESOLVED",
      source: "web-intake",
      createdAt: isoDaysAgo(2, 4),
      incident: { type: "INFRASTRUCTURE" },
      locationLabel: "Mercado Municipal, Luanda",
    },
    {
      id: "sub-005",
      type: "NEWS",
      title: "Alerta de chuva forte para as próximas 24 horas",
      content:
        "Boletim meteorológico indica precipitação intensa e risco de cheias em zonas baixas. Recomenda-se preparação de abrigos e monitorização dos níveis dos rios.",
      status: "PENDING_APPROVAL",
      source: "news-monitor",
      createdAt: isoDaysAgo(3, 2),
      incident: { type: "WEATHER_ALERT" },
      locationLabel: "Luanda",
    },
  ];

  const twins = [
    {
      id: "twin-medical-001",
      name: "Acidente rodoviário na Avenida da Independência",
      type: "MEDICAL_EMERGENCY",
      status: "ACTIVE",
      severity: "CRITICAL",
      description:
        "Colisão entre mota e automóvel com um ferido na perna. O condutor está consciente e a falar. A via tem trânsito intenso.",
      locationLabel: "Avenida da Independência, Luanda",
      latitude: -8.8383,
      longitude: 13.2344,
      currentState: {
        summary: "Uma vítima com suspeita de fratura na perna; necessária ambulância.",
        urgencyScore: 92,
        confidence: 0.86,
        missingInformation: ["Número total de vítimas confirmado", "Estado de consciência atualizado"],
        contradictions: [],
        recommendedActions: ["Enviar ambulância", "Isolar a via", "Informar a polícia de trânsito"],
      },
      _count: { events: 4, actions: 2 },
      assessments: [
        {
          id: "assess-001",
          severity: "CRITICAL",
          urgencyScore: 92,
          impactScore: 85,
          confidence: 0.86,
          rationale:
            "Relato direto de ferido consciente em via movimentada. A urgência é elevada pela possibilidade de agravamento e pelo risco de novos acidentes.",
        },
      ],
      evidences: [
        {
          id: "ev-001",
          kind: "REPORT",
          provenance: "REPORTED",
          summary: "Relato de voz recebido pelo portal público.",
          source: "public-portal",
          confidence: 0.9,
        },
        {
          id: "ev-002",
          kind: "LOCATION",
          provenance: "AI_INFERRED",
          summary: "Localização estimada a partir do texto e do mapa.",
          source: "geocoder",
          confidence: 0.74,
        },
      ],
      actions: [
        {
          id: "act-001",
          title: "Enviar ambulância e equipa de trauma",
          description: "Despachar uma ambulância para o local e preparar equipa de trauma no hospital de referência.",
          status: "PENDING_APPROVAL",
          priority: "CRITICAL",
          targetOrganizationType: "HEALTH",
          requiresHumanApproval: true,
        },
        {
          id: "act-004",
          title: "Isolar a via e regular o trânsito",
          description: "Criar perímetro de segurança e desviar o trânsito para a via paralela.",
          status: "IN_PROGRESS",
          priority: "HIGH",
          targetOrganizationType: "POLICE",
          requiresHumanApproval: true,
        },
      ],
      timeline: [
        {
          id: "evt-001",
          eventType: "SUBMISSION_RECEIVED",
          title: "Relato recebido pelo portal público",
          provenance: "REPORTED",
          createdAt: isoDaysAgo(0, 2),
        },
        {
          id: "evt-002",
          eventType: "AI_ANALYSIS",
          title: "Análise multimodal concluída",
          provenance: "AI_INFERRED",
          createdAt: isoDaysAgo(0, 1.8),
        },
        {
          id: "evt-003",
          eventType: "ACTION_RECOMMENDED",
          title: "Ação crítica recomendada: enviar ambulância",
          provenance: "AI_INFERRED",
          createdAt: isoDaysAgo(0, 1.6),
        },
        {
          id: "evt-004",
          eventType: "HUMAN_REVIEW",
          title: "Caso colocado na fila de aprovação humana",
          provenance: "HUMAN_CONFIRMED",
          createdAt: isoDaysAgo(0, 1.2),
        },
      ],
    },
    {
      id: "twin-flood-002",
      name: "Inundação no bairro Sambizanga",
      type: "FLOOD",
      status: "MONITORING",
      severity: "HIGH",
      description:
        "Rua principal alagada e água a entrar em habitações. Há relatos de carros presos e famílias a necessitar de abrigo.",
      locationLabel: "Bairro Sambizanga, Luanda",
      latitude: -8.917,
      longitude: 13.187,
      currentState: {
        summary: "Inundação urbana com impacto em habitações e vias de acesso.",
        urgencyScore: 78,
        confidence: 0.81,
        missingInformation: ["Número de famílias afetadas", "Existência de feridos"],
        contradictions: [],
        recommendedActions: ["Ativar abrigo temporário", "Distribuir água potável", "Avaliar acessos"],
      },
      _count: { events: 3, actions: 1 },
      assessments: [
        {
          id: "assess-002",
          severity: "HIGH",
          urgencyScore: 78,
          impactScore: 72,
          confidence: 0.81,
          rationale:
            "A água a entrar em casas aumenta o risco de perda de bens e doenças. A confirmação de vítimas continua pendente.",
        },
      ],
      evidences: [
        {
          id: "ev-003",
          kind: "REPORT",
          provenance: "REPORTED",
          summary: "Relato comunitário com descrição de água nas casas.",
          source: "public-portal",
          confidence: 0.88,
        },
        {
          id: "ev-004",
          kind: "WEATHER",
          provenance: "VERIFIED",
          summary: "Boletim meteorológico confirma chuva forte na região.",
          source: "weather-service",
          confidence: 0.93,
        },
      ],
      actions: [
        {
          id: "act-002",
          title: "Ativar abrigo temporário",
          description: "Preparar escola municipal como abrigo e garantir água, alimentos e apoio básico.",
          status: "APPROVED",
          priority: "HIGH",
          targetOrganizationType: "SOCIAL",
          requiresHumanApproval: true,
        },
      ],
      timeline: [
        {
          id: "evt-005",
          eventType: "SUBMISSION_RECEIVED",
          title: "Relato comunitário recebido",
          provenance: "REPORTED",
          createdAt: isoDaysAgo(0, 8),
        },
        {
          id: "evt-006",
          eventType: "CORRELATION",
          title: "Correlação com alerta meteorológico",
          provenance: "VERIFIED",
          createdAt: isoDaysAgo(0, 7.5),
        },
        {
          id: "evt-007",
          eventType: "ACTION_APPROVED",
          title: "Abrigo temporário aprovado por operador",
          provenance: "HUMAN_CONFIRMED",
          createdAt: isoDaysAgo(0, 6),
        },
      ],
    },
    {
      id: "twin-social-003",
      name: "Pedido de assistência social na Maianga",
      type: "SOCIAL_ASSISTANCE",
      status: "UNDER_REVIEW",
      severity: "MEDIUM",
      description:
        "Família com três filhos e sem rendimento há dois meses. Documentação parcial: falta comprovativo de residência atualizado.",
      locationLabel: "Maianga, Luanda",
      latitude: -8.8147,
      longitude: 13.2302,
      currentState: {
        summary: "Pedido de apoio alimentar e renda com documentação incompleta.",
        urgencyScore: 61,
        confidence: 0.76,
        missingInformation: ["Comprovativo de residência atualizado", "Composição detalhada do agregado"],
        contradictions: [],
        recommendedActions: ["Encaminhar para serviço social", "Solicitar documentação em falta"],
      },
      _count: { events: 2, actions: 1 },
      assessments: [
        {
          id: "assess-003",
          severity: "MEDIUM",
          urgencyScore: 61,
          impactScore: 58,
          confidence: 0.76,
          rationale:
            "Situação de vulnerabilidade social com informação parcial. O encaminhamento humano é necessário antes de qualquer decisão.",
        },
      ],
      evidences: [
        {
          id: "ev-005",
          kind: "DOCUMENT",
          provenance: "REPORTED",
          summary: "Documento de identificação anexado pelo requerente.",
          source: "web-intake",
          confidence: 0.8,
        },
      ],
      actions: [
        {
          id: "act-003",
          title: "Encaminhar para serviço social",
          description: "Atribuir o caso a uma equipa de serviço social para avaliação presencial.",
          status: "ASSIGNED",
          priority: "MEDIUM",
          targetOrganizationType: "SOCIAL",
          requiresHumanApproval: true,
        },
      ],
      timeline: [
        {
          id: "evt-008",
          eventType: "SUBMISSION_RECEIVED",
          title: "Pedido de assistência recebido",
          provenance: "REPORTED",
          createdAt: isoDaysAgo(1, 1),
        },
        {
          id: "evt-009",
          eventType: "CASE_STRUCTURED",
          title: "Caso estruturado com lacunas de informação",
          provenance: "AI_INFERRED",
          createdAt: isoDaysAgo(1, 0.8),
        },
      ],
    },
  ];

  const actions = [
    {
      id: "act-001",
      title: "Enviar ambulância e equipa de trauma",
      description: "Despachar uma ambulância para o local e preparar equipa de trauma no hospital de referência.",
      status: "PENDING_APPROVAL",
      priority: "CRITICAL",
      targetOrganizationType: "HEALTH",
      requiresHumanApproval: true,
      createdAt: isoDaysAgo(0, 1.5),
      twin: { id: "twin-medical-001", name: "Acidente rodoviário na Avenida da Independência" },
    },
    {
      id: "act-002",
      title: "Ativar abrigo temporário",
      description: "Preparar escola municipal como abrigo e garantir água, alimentos e apoio básico.",
      status: "APPROVED",
      priority: "HIGH",
      targetOrganizationType: "SOCIAL",
      requiresHumanApproval: true,
      createdAt: isoDaysAgo(0, 6),
      twin: { id: "twin-flood-002", name: "Inundação no bairro Sambizanga" },
    },
    {
      id: "act-003",
      title: "Encaminhar para serviço social",
      description: "Atribuir o caso a uma equipa de serviço social para avaliação presencial.",
      status: "ASSIGNED",
      priority: "MEDIUM",
      targetOrganizationType: "SOCIAL",
      requiresHumanApproval: true,
      createdAt: isoDaysAgo(1, 0.5),
      twin: { id: "twin-social-003", name: "Pedido de assistência social na Maianga" },
    },
    {
      id: "act-004",
      title: "Isolar a via e regular o trânsito",
      description: "Criar perímetro de segurança e desviar o trânsito para a via paralela.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      targetOrganizationType: "POLICE",
      requiresHumanApproval: true,
      createdAt: isoDaysAgo(0, 1),
      twin: { id: "twin-medical-001", name: "Acidente rodoviário na Avenida da Independência" },
    },
    {
      id: "act-005",
      title: "Distribuir água potável",
      description: "Entregar água potável às famílias afetadas e registar necessidades adicionais.",
      status: "COMPLETED",
      priority: "MEDIUM",
      targetOrganizationType: "WATER",
      requiresHumanApproval: false,
      createdAt: isoDaysAgo(2, 3),
      twin: { id: "twin-flood-002", name: "Inundação no bairro Sambizanga" },
    },
  ];

  const notifications = [
    {
      id: "notif-001",
      title: "Aprovação necessária",
      message: "A ação crítica «Enviar ambulância e equipa de trauma» aguarda decisão humana.",
      read: false,
      targetRole: "OPERATOR",
      createdAt: isoDaysAgo(0, 1.2),
    },
    {
      id: "notif-002",
      title: "Nova submissão crítica",
      message: "Foi recebido um relato de emergência médica na Avenida da Independência.",
      read: false,
      targetRole: null,
      createdAt: isoDaysAgo(0, 2),
    },
    {
      id: "notif-003",
      title: "Alerta meteorológico",
      message: "Previsão de chuva forte nas próximas 24 horas com risco de cheias em zonas baixas.",
      read: false,
      targetRole: null,
      createdAt: isoDaysAgo(0, 4),
    },
    {
      id: "notif-004",
      title: "Ação concluída",
      message: "A distribuição de água potável no Sambizanga foi marcada como concluída.",
      read: true,
      targetRole: null,
      createdAt: isoDaysAgo(1, 2),
    },
  ];

  const settings = [
    { key: "platform.name", value: "VITALINK AI", category: "general" },
    { key: "platform.language", value: "pt", category: "general" },
    { key: "operations.autoAssign", value: false, category: "operations" },
    { key: "operations.requireApproval", value: true, category: "operations" },
    { key: "alerts.criticalEscalationMinutes", value: 15, category: "alerts" },
    { key: "alerts.notifyOnNewSubmission", value: true, category: "alerts" },
    { key: "security.auditRetentionDays", value: 365, category: "security" },
    { key: "security.mfaRequired", value: false, category: "security" },
  ];

  const audit = [
    {
      id: "aud-001",
      action: "LOGIN",
      entity: "User",
      entityId: BASE_USERS[1].id,
      details: { source: "demo" },
      createdAt: isoDaysAgo(0, 3),
      user: { name: "Operador de Emergência" },
    },
    {
      id: "aud-002",
      action: "PUBLIC_REPORT",
      entity: "Submission",
      entityId: "sub-001",
      details: { type: "VOICE", source: "public-portal" },
      createdAt: isoDaysAgo(0, 2),
      user: { name: "system" },
    },
    {
      id: "aud-003",
      action: "AI_ANALYSIS",
      entity: "DigitalTwin",
      entityId: "twin-medical-001",
      details: { severity: "CRITICAL", confidence: 0.86 },
      createdAt: isoDaysAgo(0, 1.8),
      user: { name: "system" },
    },
    {
      id: "aud-004",
      action: "APPROVE",
      entity: "Action",
      entityId: "act-002",
      details: { status: "APPROVED" },
      createdAt: isoDaysAgo(0, 6),
      user: { name: "Operador de Emergência" },
    },
    {
      id: "aud-005",
      action: "ASSIGN",
      entity: "Action",
      entityId: "act-003",
      details: { assignee: "social-services" },
      createdAt: isoDaysAgo(1, 0.5),
      user: { name: "Administrador VITALINK" },
    },
    {
      id: "aud-006",
      action: "UPDATE_STATUS",
      entity: "Action",
      entityId: "act-005",
      details: { status: "COMPLETED" },
      createdAt: isoDaysAgo(2, 1),
      user: { name: "Operador de Emergência" },
    },
  ];

  return { submissions, twins, actions, notifications, settings, audit };
}

function readState(): DemoState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.submissions)) return parsed as DemoState;
    }
  } catch {
    localStorage.removeItem(STATE_KEY);
  }
  const seeded = seedState();
  writeState(seeded);
  return seeded;
}

function writeState(state: DemoState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable in private browsing. The demo still works in memory.
  }
}

function readUsers(): DemoUser[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed as DemoUser[];
    }
  } catch {
    localStorage.removeItem(USERS_KEY);
  }
  return BASE_USERS.map((u) => ({ ...u }));
}

function writeUsers(users: DemoUser[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors in demo mode.
  }
}

function publicUser(user: DemoUser) {
  const { passwordHash: _hash, demo: _demo, ...safe } = user;
  return safe;
}

function parseBody(body: BodyInit | null | undefined): any {
  if (!body) return {};
  if (typeof FormData !== "undefined" && body instanceof FormData) {
    const data = body.get("data");
    if (typeof data === "string") {
      try {
        return JSON.parse(data);
      } catch {
        return {};
      }
    }
    const obj: Record<string, string> = {};
    body.forEach((value, key) => {
      if (typeof value === "string") obj[key] = value;
    });
    return obj;
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return {};
}

async function sha256(value: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  return `plain:${value}`;
}

async function checkPassword(user: DemoUser, password: string): Promise<boolean> {
  if (user.demo) return password === DEMO_PASSWORD;
  if (!user.passwordHash) return false;
  return user.passwordHash === (await sha256(password));
}

function currentAuthUser(): DemoUser | null {
  try {
    const raw = localStorage.getItem("vitalink_auth");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.user ?? null;
  } catch {
    return null;
  }
}

function severityForType(type: string): string {
  const t = (type || "").toUpperCase();
  if (["VOICE", "MEDICAL_EMERGENCY", "ACCIDENT"].includes(t)) return "CRITICAL";
  if (["IMAGE", "FLOOD", "WEATHER_ALERT", "REPORT"].includes(t)) return "HIGH";
  if (["DOCUMENT", "SOCIAL_ASSISTANCE"].includes(t)) return "MEDIUM";
  return "LOW";
}

function twinTypeForType(type: string): string {
  const t = (type || "").toUpperCase();
  if (t === "VOICE") return "MEDICAL_EMERGENCY";
  if (t === "FLOOD" || t === "WEATHER") return "FLOOD";
  if (t === "DOCUMENT") return "SOCIAL_ASSISTANCE";
  return t || "GENERAL";
}

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createTwinFromSubmission(state: DemoState, submission: any, input: any) {
  const twinId = nextId("twin");
  const severity = severityForType(input.type);
  const type = twinTypeForType(input.type);
  const title = input.title || submission.title || "Novo caso operacional";
  const latitude = Number(input.location?.lat);
  const longitude = Number(input.location?.lng);
  const twin = {
    id: twinId,
    name: title,
    type,
    status: "MONITORING",
    severity,
    description: input.content || "Caso criado a partir de um novo relato.",
    locationLabel: input.location?.label || null,
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    currentState: {
      summary: input.content || "Relato recebido e estruturado automaticamente.",
      urgencyScore: severity === "CRITICAL" ? 88 : severity === "HIGH" ? 72 : 55,
      confidence: 0.78,
      missingInformation: ["Validação humana da informação recebida"],
      contradictions: [],
      recommendedActions: ["Rever o caso", "Confirmar dados em falta"],
    },
    _count: { events: 1, actions: 1 },
    assessments: [
      {
        id: nextId("assess"),
        severity,
        urgencyScore: severity === "CRITICAL" ? 88 : severity === "HIGH" ? 72 : 55,
        impactScore: severity === "CRITICAL" ? 80 : 60,
        confidence: 0.78,
        rationale: "Avaliação automática preliminar do relato recebido. Requer confirmação humana.",
      },
    ],
    evidences: [
      {
        id: nextId("ev"),
        kind: input.type || "REPORT",
        provenance: "REPORTED",
        summary: input.content || "Relato submetido pelo utilizador.",
        source: input.source || "public-portal",
        confidence: 0.82,
      },
    ],
    actions: [
      {
        id: nextId("act"),
        title: "Rever e classificar manualmente",
        description: "Confirmar a informação do relato e decidir o encaminhamento adequado.",
        status: "PENDING_APPROVAL",
        priority: severity === "CRITICAL" ? "CRITICAL" : "HIGH",
        targetOrganizationType: "OPERATIONS",
        requiresHumanApproval: true,
      },
    ],
    timeline: [
      {
        id: nextId("evt"),
        eventType: "SUBMISSION_RECEIVED",
        title: "Relato recebido",
        provenance: "REPORTED",
        createdAt: submission.createdAt,
      },
    ],
  };

  state.twins.unshift(twin);
  return twin;
}

function addAudit(state: DemoState, action: string, entity: string, entityId: string, details: any, userName?: string) {
  state.audit.unshift({
    id: nextId("aud"),
    action,
    entity,
    entityId,
    details,
    createdAt: new Date().toISOString(),
    user: { name: userName || currentAuthUser()?.name || "system" },
  });
}

function createSubmission(state: DemoState, input: any, files: number) {
  const submission = {
    id: nextId("sub"),
    type: input.type || "TEXT",
    title: input.title || `Novo relato ${input.type || "TEXT"}`,
    content: input.content || "",
    status: "RECEIVED",
    source: input.source || "public-portal",
    createdAt: new Date().toISOString(),
    incident: { type: twinTypeForType(input.type) },
    locationLabel: input.location?.label || null,
    mediaCount: files,
  };
  state.submissions.unshift(submission);
  const twin = createTwinFromSubmission(state, submission, input);
  submission.incident = { type: twin.type };
  state.notifications.unshift({
    id: nextId("notif"),
    title: "Nova submissão recebida",
    message: submission.title,
    read: false,
    targetRole: null,
    createdAt: submission.createdAt,
  });
  addAudit(state, "PUBLIC_REPORT", "Submission", submission.id, {
    type: submission.type,
    source: submission.source,
  });
  return submission;
}

function counts(state: DemoState) {
  const pendingStatuses = ["RECEIVED", "ANALYZING", "NEEDS_VERIFICATION", "PENDING_APPROVAL"];
  const received = state.submissions.length;
  const pending = state.submissions.filter((s) => pendingStatuses.includes(s.status)).length;
  const resolved = state.submissions.filter((s) => ["RESOLVED", "CLOSED"].includes(s.status)).length;
  const inProgress = state.actions.filter((a) => ["APPROVED", "ASSIGNED", "IN_PROGRESS"].includes(a.status)).length;
  const byType: Record<string, number> = {};
  const bySeverity: Record<string, number> = {};
  for (const twin of state.twins) {
    byType[twin.type] = (byType[twin.type] || 0) + 1;
    bySeverity[twin.severity] = (bySeverity[twin.severity] || 0) + 1;
  }
  return { received, pending, resolved, inProgress, byType, bySeverity };
}

export async function demoRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const clean = path.split("?")[0].replace(/\/+$/, "") || "/";
  const body = parseBody(options.body);
  const state = readState();

  // Authentication
  if (clean === "/auth/login" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const users = readUsers();
    const user = users.find((u) => u.email.toLowerCase() === email);
    if (!user || !(await checkPassword(user, password))) {
      throw new Error("Invalid email or password");
    }
    const token = `demo.${user.id}.${Date.now().toString(36)}`;
    addAudit(state, "LOGIN", "User", user.id, { source: "demo" }, user.name);
    writeState(state);
    return { token, user: publicUser(user) } as T;
  }

  if (clean === "/auth/register" && method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const confirm = String(body.confirmPassword || "");
    if (!email || password.length < 8) throw new Error("Password must have at least 8 characters");
    if (password !== confirm) throw new Error("Passwords do not match");
    const users = readUsers();
    if (users.some((u) => u.email.toLowerCase() === email)) throw new Error("Email already registered");
    const user: DemoUser = {
      id: nextId("user"),
      email,
      name: String(body.name || email.split("@")[0]),
      role: "VIEWER",
      organizationId: null,
      avatarUrl: null,
      passwordHash: await sha256(password),
    };
    users.push(user);
    writeUsers(users);
    const token = `demo.${user.id}.${Date.now().toString(36)}`;
    addAudit(state, "REGISTER", "User", user.id, { email }, user.name);
    writeState(state);
    return { token, user: publicUser(user) } as T;
  }

  if (clean === "/auth/forgot-password" && method === "POST") {
    const token = uid("reset");
    return {
      ok: true,
      message: "If the account exists, a reset link has been sent.",
      devResetUrl: `/reset-password?token=${token}`,
    } as T;
  }

  if (clean === "/auth/reset-password" && method === "POST") {
    if (!body.token) throw new Error("Invalid or expired reset token");
    return { ok: true } as T;
  }

  if (clean === "/auth/me" && method === "GET") {
    const user = currentAuthUser();
    if (!user) throw new Error("Unauthorized");
    return { user } as T;
  }

  if (clean === "/auth/profile" && (method === "PATCH" || method === "POST")) {
    const user = currentAuthUser();
    if (!user) throw new Error("Unauthorized");
    const users = readUsers();
    const index = users.findIndex((u) => u.id === user.id);
    if (index >= 0) {
      users[index] = { ...users[index], name: String(body.name || users[index].name) };
      writeUsers(users);
      const updated = publicUser(users[index]);
      try {
        localStorage.setItem("vitalink_auth", JSON.stringify({ token: `demo.${user.id}`, user: updated }));
      } catch {
        // Ignore storage errors.
      }
      return { user: updated } as T;
    }
    return { user } as T;
  }

  // Dashboard
  if (clean === "/dashboard" && method === "GET") {
    const c = counts(state);
    return {
      received: c.received,
      verified: state.twins.filter((t) => t.severity === "HIGH").length,
      pending: c.pending,
      inProgress: c.inProgress,
      resolved: c.resolved,
      avgProcessingMs: 2500,
      avgResponseMs: 420000,
      byType: c.byType,
      bySeverity: c.bySeverity,
    } as T;
  }

  // Submissions
  if (clean === "/submissions" && method === "GET") {
    return { submissions: state.submissions } as T;
  }

  if ((clean === "/submissions" || clean === "/submissions/public") && method === "POST") {
    const files = typeof FormData !== "undefined" && options.body instanceof FormData
      ? options.body.getAll("files").filter((f) => typeof f !== "string").length
      : 0;
    const submission = createSubmission(state, body, files);
    writeState(state);
    return { submission } as T;
  }

  // Digital twins
  if (clean === "/twins" && method === "GET") {
    return { twins: state.twins } as T;
  }

  const twinMatch = clean.match(/^\/twins\/([^/]+)$/);
  if (twinMatch && method === "GET") {
    const twin = state.twins.find((t) => t.id === twinMatch[1]);
    if (!twin) throw new Error("Twin not found");
    return { twin } as T;
  }

  const eventsMatch = clean.match(/^\/twins\/([^/]+)\/events$/);
  if (eventsMatch && method === "GET") {
    const twin = state.twins.find((t) => t.id === eventsMatch[1]);
    if (!twin) throw new Error("Twin not found");
    return { events: twin.timeline || [] } as T;
  }

  // Actions
  if (clean === "/actions" && method === "GET") {
    return { actions: state.actions } as T;
  }

  if (clean === "/actions" && method === "POST") {
    const twin = state.twins.find((t) => t.id === body.twinId);
    const action = {
      id: nextId("act"),
      title: body.title || "Nova ação operacional",
      description: body.description || "",
      status: "PENDING_APPROVAL",
      priority: body.priority || "MEDIUM",
      targetOrganizationType: body.targetOrganizationType || "OPERATIONS",
      requiresHumanApproval: body.requiresHumanApproval !== false,
      createdAt: new Date().toISOString(),
      twin: twin ? { id: twin.id, name: twin.name } : null,
    };
    state.actions.unshift(action);
    addAudit(state, "CREATE", "Action", action.id, body);
    writeState(state);
    return { action } as T;
  }

  const approveMatch = clean.match(/^\/actions\/([^/]+)\/approve$/);
  if (approveMatch && method === "POST") {
    const action = state.actions.find((a) => a.id === approveMatch[1]);
    if (!action) throw new Error("Action not found");
    action.status = body.approved === false ? "REJECTED" : "APPROVED";
    addAudit(state, action.status === "APPROVED" ? "APPROVE" : "REJECT", "Action", action.id, body);
    writeState(state);
    return { action } as T;
  }

  const assignMatch = clean.match(/^\/actions\/([^/]+)\/assign$/);
  if (assignMatch && method === "POST") {
    const action = state.actions.find((a) => a.id === assignMatch[1]);
    if (!action) throw new Error("Action not found");
    action.status = "ASSIGNED";
    addAudit(state, "ASSIGN", "Action", action.id, body);
    writeState(state);
    return { action } as T;
  }

  const statusMatch = clean.match(/^\/actions\/([^/]+)\/status$/);
  if (statusMatch && (method === "PATCH" || method === "POST")) {
    const action = state.actions.find((a) => a.id === statusMatch[1]);
    if (!action) throw new Error("Action not found");
    action.status = String(body.status || action.status);
    addAudit(state, "UPDATE_STATUS", "Action", action.id, body);
    writeState(state);
    return { action } as T;
  }

  // Notifications
  if (clean === "/notifications" && method === "GET") {
    const notifications = state.notifications;
    return { notifications, unread: notifications.filter((n) => !n.read).length } as T;
  }

  if (clean === "/notifications/read-all" && method === "POST") {
    state.notifications.forEach((n) => {
      n.read = true;
    });
    writeState(state);
    return { ok: true } as T;
  }

  const readMatch = clean.match(/^\/notifications\/([^/]+)\/read$/);
  if (readMatch && (method === "POST" || method === "PATCH")) {
    const notification = state.notifications.find((n) => n.id === readMatch[1]);
    if (notification) notification.read = true;
    writeState(state);
    return { notification } as T;
  }

  // Settings
  if (clean === "/settings" && method === "GET") {
    return { settings: state.settings } as T;
  }

  if (clean === "/settings" && (method === "PUT" || method === "POST")) {
    const items = Array.isArray(body.settings) ? body.settings : [];
    for (const item of items) {
      if (!item?.key) continue;
      const existing = state.settings.find((s) => s.key === item.key);
      if (existing) {
        existing.value = item.value;
        existing.category = item.category || existing.category;
      } else {
        state.settings.push({ key: item.key, value: item.value, category: item.category || "general" });
      }
    }
    writeState(state);
    return { settings: state.settings } as T;
  }

  // Audit
  if (clean === "/audit-logs" && method === "GET") {
    return { logs: state.audit } as T;
  }

  // Health probe used by some deployments.
  if (clean === "/health") {
    return { ok: true, demo: true } as T;
  }

  throw new Error(`Demo endpoint not implemented: ${method} ${clean}`);
}
