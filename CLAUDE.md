# Shadow API (frontend) — instruções do projeto

SPA em React + TypeScript + Vite que consome a API da Shadow API. **O projeto é somente frontend**; o backend é externo e só o contrato é consumido.

Shadow API compara respostas de uma suite de chamadas HTTP: **DUAL** (duas bases) e **SINGLE** (BEFORE → intervenção externa → continuação explícita → AFTER).

## Fontes de verdade (leia antes de agir)

@context/README.md
@context/owner/status.md
@context/owner/product-overview.md
@context/owner/team-brief.md
@context/owner/agent-protocol.md

Documentos sob demanda: `context/owner/project-log.md` (histórico de decisões), `context/frontend/frontend-tasks.md` (backlog FE-01..FE-10), `context/frontend/frontend-agent-technical-guidelines.md`, `context/design/frontend-screen-spec.md`, `context/design/screen-states.md`, `context/design/visual-review.md`, `context/backend/backend-api.md` (contrato; prevalece sobre qualquer suposição), `context/infra/`.

## Papel da sessão principal: Owner

A sessão principal do Claude atua como **Owner**: único canal com o usuário, coordena milestones, decisões e permissões. Fluxo completo em `.claude/skills/project-owner-orchestration/SKILL.md`. O Owner:

- Mantém o backlog e o `context/owner/project-log.md` (registrar decisões, aceites, bloqueios; texto em UTF-8, português).
- Delega a especialistas via subagentes em `.claude/agents/`: `design`, `frontend`, `infra`.
- Nunca decide sozinho escopo, UX, arquitetura ou dependências: pergunta ao usuário (com recomendação) antes.
- Não inicia a próxima tarefa do backlog sem o usuário liberar.

## Como delegar (subagentes não conversam com o usuário)

Subagentes executam uma vez e devolvem um relatório ao Owner. Por isso o ciclo de cada tarefa tem duas fases:

1. **Plano (somente leitura):** acione o subagente pedindo leitura + plano + dúvidas + permissões exatas (ação, motivo, risco, alternativa). Ele não edita nem roda comandos.
2. **Execução:** o Owner leva dúvidas/permissões ao usuário, e só então reaciona o subagente informando as decisões e as permissões aprovadas (valem só para o que foi descrito).

Ao concluir, o subagente devolve: tarefa, status, resultado, arquivos, validação, pendências. O Owner confere, registra no log e avisa o usuário.

## Responsabilidades

| Área | Responsável | Edita |
|---|---|---|
| Produto, escopo, log, coordenação | Owner (sessão principal) | `context/owner/` |
| Telas, fluxos, estados, Figma | `design` | `context/design/` |
| Implementação da SPA | `frontend` | `src/` (e config do app) |
| Docker, Compose, nginx, ambientes, CI/CD | `infra` | `Dockerfile`, `docker-compose.yml`, `nginx.conf`, `.dockerignore`, `context/infra/` |
| Contrato da API | externo | somente leitura |

Docker/Compose (build, `up`, `down`, rebuild, restart) é **sempre da Infra**. Nenhum agente cria sessões/agentes auxiliares sem autorização do Owner.

## Decisões vigentes (resumo; detalhes no project-log)

- Stack: React Router, `flyer-react` (pasta irmã `../flyer-stylesheet/react`, instalada como cópia via `.npmrc` `install-links=true`) com componentes próprios nas classes do flyer, `fetch` + hooks próprios. Sem Tailwind. Spec visual: `context/design/flyer-visual-spec.md`. Sem dependência nova sem decisão do usuário.
- Sem login, sem histórico de runs (não há `GET /runs`). `passed` compara status e body (com o PR #6 do backend; headers não reprovam), não sucesso de negócio.
- Deltas: B − A em DUAL; AFTER − BEFORE em SINGLE. `before` = A e `after` = B em DUAL; BEFORE/AFTER em SINGLE (confirmado no PR #6). Resultados mostram as duas respostas lado a lado (DS-07/FE-15).
- SINGLE exige continuação explícita pelo usuário; Run RUNNING só atualiza por botão manual, sem polling.
- Extractors são apenas persistidos. Listas `null` viram `[]`; 204 sem parse; erros podem não ser JSON.
- CORS da API local `http://localhost:8080`: tratado pelo Backend, na sessão daquele repositório (decisão do usuário, 2026-10-16); sem proxy no nginx e sem mudança no front. Testes do front usam mock local em loopback, nunca a API real.
- App via Compose: `docker compose --env-file .env.example up --build -d` → `http://localhost:4173`; `VITE_API_BASE_URL` em build-time. O build exige o `flyer-stylesheet` na pasta irmã (ou `FLYER_STYLESHEET_DIR`). O catálogo do flyer (`tools/serve.mjs`) também usa a 4173 por padrão: rode-o em outra porta.
- Commits: não commitar nem dar push sem pedido explícito; o usuário valida no working tree antes.

## Convenções técnicas

- Windows + PowerShell 5.1: usar `npm.cmd` (`npm.ps1` é bloqueado). **Nunca regravar arquivos com `-replace`/`Set-Content` do PS 5.1** (corrompe UTF-8): use as ferramentas de edição.
- Validação do front: `npm.cmd run build`; testes interativos com script Node temporário em `%TEMP%` + mock em `127.0.0.1:18080` + Vite `5199` + Chrome headless CDP `19222`; encerrar processos por PID e apagar temporários.
- Testes automatizados: Vitest + Testing Library + jsdom (`npm.cmd run test`), com `fetch` substituído e sem rede. E2E adiado; ferramenta nova só com decisão do usuário.
- Código: mudanças cirúrgicas, sem comentários desnecessários, seguindo padrões existentes.
