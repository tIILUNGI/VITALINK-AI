# Política de segurança

## Âmbito

Esta política cobre a API, a aplicação web, os uploads e os dados operacionais do MVP VITALINK AI.

## Reportar vulnerabilidades

Não abrir issues públicas com detalhes exploráveis. Enviar um relatório privado ao mantenedor do repositório com:

- descrição do problema;
- passos de reprodução;
- impacto potencial;
- versão ou commit afetado.

## Controlos implementados

### Transporte e cabeçalhos

- Cabeçalhos `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy`.
- Content Security Policy no nginx.
- `X-Powered-By` removido.

### Autenticação

- Palavras-passe com bcrypt (custo 10).
- JWT com expiração configurável.
- Segredo JWT obrigatório com pelo menos 32 caracteres quando `NODE_ENV=production`.
- RBAC nas rotas sensíveis.
- Mensagem genérica de credenciais inválidas.

### Recuperação de palavra-passe

- Token aleatório de 32 bytes.
- Apenas o hash SHA-256 é persistido.
- Validade de 1 hora e uso único.
- Tokens anteriores são invalidados.
- Resposta genérica para evitar enumeração de contas.

### Rate limiting

- Limite global na API.
- Limites específicos para login, registo, recuperação de palavra-passe e relato público.

### Validação e uploads

- Validação com Zod em todos os payloads relevantes.
- Uploads limitados por tamanho e quantidade.
- Apenas MIME types permitidos.
- Extensão do ficheiro gerada pelo servidor a partir do MIME type.
- SVG, HTML e executáveis rejeitados.

### Dados e auditoria

- Operações críticas registadas em `AuditLog`.
- Inferências de IA marcadas como `AI_INFERRED`.
- Ações críticas exigem aprovação humana.

## Recomendações para produção

- Usar HTTPS obrigatório e HSTS.
- Guardar segredos num gestor de segredos, nunca no repositório.
- Migrar tokens de sessão para cookies `HttpOnly`, `Secure` e `SameSite`.
- Adicionar MFA para administradores.
- Substituir armazenamento local por object storage com antivírus.
- Configurar backups, monitorização e alertas.
- Executar `npm audit` e atualizações de dependências em CI.
- Restringir acessos à base de dados por rede privada.
