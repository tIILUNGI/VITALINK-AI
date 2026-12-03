# VITALINK AI — Pitch

## 1. One-liner

**VITALINK AI transforma sinais humanos multimodais em inteligência operacional verificada, com Digital Twins e aprovação humana, para coordenar resposta em tempo real.**

## 2. O Problema

Em emergências e crises sociais, a informação chega fragmentada:

- **Canais dispersos**: chamadas, mensagens, áudio, fotos, documentos, localização.
- **Dados não estruturados**: difíceis de triar, correlacionar e priorizar.
- **Ruído operacional**: equipas perdem tempo a filtrar informação em vez de agir.
- **Baixa rastreabilidade**: decisões críticas sem evidência, proveniência e auditoria.
- **Risco de automação cega**: IA sem controlo humano pode agravar decisões sensíveis.

**Resultado:** atraso na resposta, má coordenação entre instituições e menor confiança operacional.

## 3. A Solução

O VITALINK AI é uma plataforma de inteligência e coordenação operacional que:

1. **Recebe** relatos multimodais (texto, voz, imagem, documento, localização) por portal público ou intake interno.
2. **Analisa** com IA para extrair entidades, classificar incidentes, avaliar severidade/confiança e identificar lacunas.
3. **Modela** a situação em **Digital Twins** vivos (incidentes, comunidades, recursos, beneficiários).
4. **Recomenda** ações priorizadas com justificação e organização alvo.
5. **Exige aprovação humana** antes de ações críticas.
6. **Regista** tudo com auditoria, proveniência e timeline.

## 4. Demo / Como Funciona

### Cenário A — Emergência Médica
- Cidadão envia áudio + localização pelo portal público.
- IA classifica como emergência crítica e cria Digital Twin.
- Sistema recomenda despacho e equipa.
- Operador humano valida e aprova a ação.

### Cenário B — Inundação
- Múltiplos relatos com imagens e localizações chegam.
- Sistema correlaciona evidências e atualiza o twin.
- Painel mostra zonas prioritárias no mapa.
- Proteção civil recebe ação recomendada com aprovação humana.

### Cenário C — Assistência Social
- Pedido chega com informação incompleta.
- IA sinaliza lacunas e estrutura o caso.
- Caso é encaminhado à instituição correta com rastreabilidade.

## 5. Diferenciação

| VITALINK AI | Ferramentas tradicionais |
|---|---|
| Intake multimodal unificado | Canais separados |
| Digital Twins operacionais | Registos estáticos/tickets |
| Proveniência (`REPORTED/AI_INFERRED/VERIFIED/HUMAN_CONFIRMED`) | Informação sem origem clara |
| Human-in-the-loop por desenho | Automação opaca ou manual total |
| Auditoria e timeline | Rastreabilidade limitada |
| Tempo real (WebSocket) | Atualizações atrasadas |

## 6. Produto (MVP Atual)

Já implementado:

- Landing page institucional + identidade visual premium.
- Portal público de relato `/report` sem conta.
- Auth completa: login, registo, recuperação/redefinição de palavra-passe.
- Painel interno: dashboard, intake, submissões, digital twins, ações, mapa, auditoria, settings, perfil.
- Pipeline IA com Gemini + fallback determinístico.
- Aprovação humana para ações críticas.
- Notificações, auditoria e WebSocket.
- i18n PT/EN.
- Docker Compose com PostgreSQL/PostGIS, Redis, API e Web.

## 7. Mercado e Utilizadores

### Utilizadores
- Proteção civil e gestão de emergências.
- Centros de coordenação operacional.
- Municípios e serviços sociais.
- ONGs e instituições humanitárias.
- Operadores de contact centers críticos.

### Casos de uso
- Emergências médicas.
- Desastres naturais.
- Assistência social.
- Incidentes urbanos/infrastrutura.
- Gestão de crises comunitárias.

## 8. Modelo de Negócio (Proposto)

- **SaaS B2G/B2B**: licença por instituição/município.
- **Por volume**: número de submissões, operadores ou incidentes ativos.
- **Enterprise/On-prem**: implantação privada para entidades sensíveis.
- **Implementação & integração**: integração com sistemas legados, formação e suporte.
- **Módulos premium**: analytics avançado, integrações SMS/WhatsApp, modelos IA especializados.

## 9. Impacto

- **Mais rápido**: triagem e priorização assistidas por IA.
- **Mais confiável**: proveniência, evidência e auditoria.
- **Mais seguro**: controlo humano em decisões críticas.
- **Mais coordenado**: visão única operacional entre equipas e instituições.

## 10. Roadmap

### Próximos 3 meses
- Verificação de email e aprovação de contas por perfil.
- Rate limiting e hardening de segurança.
- Fila assíncrona para processamento IA/media.
- Melhorias no mapa e correlação geoespacial.

### 6–12 meses
- App móvel/offline para campo.
- Integrações WhatsApp/SMS/voz.
- Storage S3 e observabilidade completa.
- Modelos IA especializados por domínio.
- Pilotos com municípios/proteção civil.

## 11. O Pedido (Ask)

Procuramos:

- **Parceiros piloto**: proteção civil, municípios, ONGs e instituições sociais.
- **Apoio técnico/infra**: créditos cloud, dados, integração e segurança.
- **Financiamento seed**: para evolução do MVP, pilotos e equipa.

**Objetivo do piloto:** validar redução de tempo de triagem, melhoria da coordenação e qualidade da rastreabilidade em cenários reais.

## 12. Pitch de 30 Segundos

> Em crises, a informação chega por voz, texto, fotos e localização, mas chega desorganizada. O VITALINK AI transforma esses sinais em inteligência operacional verificada. A plataforma analisa relatos multimodais, cria Digital Twins da situação, recomenda ações e mantém o humano no controlo antes de decisões críticas. O resultado é uma resposta mais rápida, coordenada e auditável para emergências e assistência social.
