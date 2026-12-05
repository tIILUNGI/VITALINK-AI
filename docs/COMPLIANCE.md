# Conformidade e evidências

Este documento mapeia os parâmetros de avaliação do projeto para a implementação e para comandos de verificação reproduzíveis.

## 1. Qualidade do código

| Evidência | Estado |
|---|---|
| TypeScript estrito em API, web e packages | Implementado |
| Build de produção sem erros | `npm run build` |
| Separação por módulos, rotas, middleware e serviços | Implementado |
| Erros de validação devolvidos como HTTP 400 com detalhe por campo | `apps/api/src/middleware/error.ts` |
| Testes unitários organizados por domínio | `apps/api/src/__tests__`, `apps/web/src/i18n/translations.test.ts` |
| Build dos packages partilhados antes dos testes | Script `pretest` em `package.json` |
| CI com instalação, geração Prisma, testes e build | `.github/workflows/ci.yml` |

## 2. Segurança

| Controlo | Implementação |
|---|---|
| Cabeçalhos HTTP | `apps/api/src/middleware/security.ts` e `apps/web/nginx.conf` |
| CORS restrito | `apps/api/src/app.ts` com origem configurável |
| Rate limiting | Limites globais e específicos em login, registo, recuperação e relato público |
| Validação de entrada | Schemas Zod em `packages/validation` |
| Autenticação e autorização | JWT e RBAC em `apps/api/src/middleware/auth.ts` |
| Segredo JWT | Obrigatório com pelo menos 32 caracteres em produção |
| Uploads | MIME types permitidos, extensões geradas pelo servidor, limites de tamanho |
| Palavras-passe | bcrypt com custo 10 |
| Reset de palavra-passe | Token aleatório com hash SHA-256, validade de 1 hora e uso único |
| Auditoria | Registo de operações críticas em `AuditLog` |
| Erros internos | Mensagem genérica em produção para respostas 500 |

Política detalhada: [`SECURITY.md`](SECURITY.md).

## 3. Eficiência

| Medida | Implementação |
|---|---|
| Code splitting | Rotas carregadas com `React.lazy` e `Suspense` |
| Chunks de vendor | React, queries, gráficos e mapas separados em `apps/web/vite.config.ts` |
| Compressão | gzip no nginx |
| Cache | Assets com `Cache-Control` de 1 ano |
| Consultas | Índices Prisma em submissões, notificações, auditoria, ações e gémeos digitais |
| Uploads | Limite por ficheiro e número máximo de ficheiros por submissão |

## 4. Testes

Executar:

```bash
npm test
```

O script `pretest` compila primeiro os packages `shared-types` e `validation`, garantindo que os testes funcionam numa clonagem limpa e em CI.

Cobertura funcional dos testes:

- Hash e verificação de palavras-passe.
- Assinatura e validação de tokens JWT.
- Schemas de login, registo, reset, submissões, ações e estados.
- Classificação e recomendações do fallback de IA.
- Cabeçalhos de segurança e rate limiting.
- Política de uploads e extensões seguras.
- Paridade de chaves de tradução PT/EN e ausência de separadores com travessão.

Resultado atual: **30 testes aprovados**.

## 5. Acessibilidade

| Medida | Implementação |
|---|---|
| Skip link | `Layout.tsx` |
| Landmarks | `header`, `nav`, `main`, `footer` |
| Navegação por teclado | Estados `focus-visible` e fecho do menu com `Escape` |
| Menu móvel | `aria-expanded`, `aria-controls` e overlay com rótulo |
| Formulários | Labels associados, `aria-invalid`, `aria-describedby` e mensagens com `role="alert"` |
| Idioma | Botões PT/EN com `aria-pressed` |
| Contraste | Texto secundário reforçado no shell interno |
| Movimento | Transições curtas e sem animações automáticas obrigatórias |

## 6. Alinhamento com a declaração do problema

O sistema cobre o percurso completo descrito no problema:

1. **Recolha multimodal**: portal público com texto, áudio, imagem, documento e localização.
2. **Estruturação**: pipeline de IA que produz tipo de incidente, severidade, entidades, lacunas e recomendações.
3. **Verificação**: proveniência explícita e aprovação humana.
4. **Coordenação**: gémeos digitais, ações, mapa, notificações e auditoria.
5. **Transparência**: interface bilingue e documentação técnica.

## 7. Deploy estático sem backend

| Requisito | Implementação |
|---|---|
| Login em produção apenas com frontend | `apps/web/src/services/demo.ts` valida as credenciais demo e emite token local |
| Dados operacionais | Sementes realistas de submissões, gémeos digitais, ações, notificações, auditoria e configurações |
| Persistência | `localStorage` por browser; novos relatos aparecem no painel interno |
| Deteção automática | `apps/web/src/services/api.ts` ativa o modo demo em hosts estáticos ou quando a API falha |
| API real | Continua a ser preferida quando disponível (Docker/nginx ou `VITE_API_URL`) |
| Rotas SPA | `vercel.json` na raiz e em `apps/web/` com rewrite para `index.html` |

## 8. Limitações declaradas e validação pendente

O modo demo é local ao browser e não representa uma operação partilhada entre
instituições. Indicadores, cenários e testemunhos da landing page são
ilustrativos; os testemunhos estão identificados como feedback de piloto e não
atribuídos a instituições reais.

O fallback determinístico mantém o MVP utilizável, mas não substitui a
validação de transcrição, OCR, extração de evidências, duplicados,
classificação de risco e recomendações de um modelo multimodal. O plano
detalhado está em [`VALIDATION_PLAN.md`](VALIDATION_PLAN.md).

Antes de produção devem ser concluídos MFA/SSO, sessões HttpOnly, gestão de
segredos, armazenamento externo com antivírus, backups, monitorização,
`npm audit` e teste de penetração.

## 9. Restrições do repositório

| Requisito | Estado |
|---|---|
| Tamanho inferior a 10 MB | Clonagem limpa com **1,89 MB** no total e **0,63 MB** em `.git` |
| Repositório público | `gh repo view --json visibility` devolve `PUBLIC` |
| Uma única ramificação | Apenas `main`, local e remota |
| CI | Workflow `CI` concluído com sucesso em `main` |

Verificação:

```bash
git branch -a
git ls-remote --heads origin
git count-objects -vH
gh repo view --json visibility,defaultBranchRef,diskUsage
git clone --depth 1 https://github.com/tIILUNGI/VITALINK-AI.git /tmp/vitalink-check
du -sh /tmp/vitalink-check
```

Os vídeos narrativos (cerca de 14 MB) são distribuídos como assets da release `v1.0.0` e não fazem parte do histórico Git. Isto mantém o repositório muito abaixo do limite de 10 MB.
