# Limites e plano de validação

Este documento separa claramente a demonstração do MVP da operação real.

## Demonstração versus operação

Quando a aplicação é publicada apenas como frontend, o modo demo usa dados
seed e `localStorage` por navegador. Esses dados não são partilhados entre
instituições, não constituem registos operacionais reais e não devem ser
usados para decisões de emergência.

Os números, percentuais, ocorrências e cenários apresentados na landing page
servem para explicar o fluxo do produto. A interface identifica esse estado
como **demonstração / dados ilustrativos**. O backend real exige base de dados,
autenticação configurada, armazenamento e dados institucionais autorizados.

## Indicadores e testemunhos

Nenhum indicador visual da landing page deve ser interpretado como KPI
operacional, impacto medido ou resultado de um piloto sem fonte e período
identificados. Numa implantação real, cada KPI deve guardar definição,
fórmula, período, fonte, responsável pela validação e limitações conhecidas.

Os testemunhos da landing page estão explicitamente marcados como feedback
ilustrativo de piloto. Não representam declarações de instituições reais.
Só podem ser substituídos por testemunhos reais após autorização escrita e
identificação verificável da instituição.

## Segurança antes de produção

Antes de uso institucional devem ser concluídos, no mínimo:

1. refresh tokens e sessões em cookies `HttpOnly`, `Secure` e `SameSite`;
2. MFA ou SSO para administradores e operadores;
3. gestor de segredos, rotação de chaves e HSTS;
4. object storage com antivírus, backups e política de retenção;
5. monitorização, alertas, recuperação de desastre e revisão de permissões;
6. `npm audit` e atualização de dependências no pipeline de CI;
7. teste de penetração e revisão de privacidade/DPIA para dados sensíveis.

## Validação da inteligência artificial

O fallback determinístico garante disponibilidade do MVP, mas não é análise
multimodal equivalente a um modelo Gemini. A validação deve ser feita
separadamente, com conjunto de dados anotado e revisão humana:

| Capacidade | Validação recomendada |
|---|---|
| Transcrição | WER/CER por idioma, ruído, sotaque e qualidade de áudio |
| OCR | Precisão de texto e campos por tipo de documento |
| Extração de evidências | Precisão, recall e taxa de campos em falta |
| Deteção de duplicados | Precisão/recall por proximidade, tipo e janela temporal |
| Classificação de risco | Matriz de confusão, recall de críticos e calibração |
| Recomendações | Avaliação por especialistas, taxa de aceitação e incidentes |
| Segurança da IA | Prompt injection, dados adversariais, leakage e red teaming |

Nenhuma inferência `AI_INFERRED` deve ser tratada como facto `VERIFIED` sem
evidência ou aprovação humana.
