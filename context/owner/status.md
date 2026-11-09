# Shadow API — estado atual e retomada de sessão

**Atualizado em:** 2026-11-05
**Finalidade:** ponto de entrada para qualquer sessão nova (Claude Code ou Copilot) retomar o projeto sem depender do histórico das conversas. Ler este arquivo, depois [agent-protocol.md](./agent-protocol.md) e o fim do [project-log.md](./project-log.md).

## Resumo

Projeto **somente frontend** (SPA React + TypeScript + Vite) para a Shadow API, que compara respostas de suites HTTP em modo DUAL e SINGLE. O backend é externo; o contrato está em [backend-api.md](../backend/backend-api.md). **Entregues e aceitas:** FE-01..FE-09, INF-01, DS-01 e DS-02. **Em aberto:** FE-10 (proposta; aguarda liberação do usuário). O app roda em Docker em `http://localhost:4173` (imagem com FE-07 e FE-08, rebuild de 2026-10-08).

## Entregas aceitas

| ID | Entrega | Responsável |
|---|---|---|
| FE-01 | Base SPA, rotas, fallback 404, config da API, componentes próprios | Front-End |
| FE-02 | Camada de API em `src/api/` (12 operações, `ApiRequestError`, `null`→`[]`, 204 sem body) | Front-End |
| FE-03 | Listar e criar suites | Front-End |
| FE-04 | Detalhe da suite e CRUD de steps (reordenar Subir/Descer, confirmação de remoção) | Front-End |
| FE-05 | Nova run DUAL e SINGLE | Front-End |
| FE-06 | Estado da run, atualização manual, continuação explícita de SINGLE | Front-End |
| FE-07 | Resultados e diffs da run COMPLETED | Front-End |
| FE-08 | Polimento: overflow, contraste, alvos de toque, foco do diálogo | Front-End |
| FE-09 | Testes automatizados, etapa 1 (Vitest + Testing Library, 73 testes) | Front-End |
| INF-01 | Dockerfile (Node 22 + nginx), Compose, `.dockerignore`, `nginx.conf` | Infra |
| DS-01 | Estados e fluxos das telas em [screen-states.md](../design/screen-states.md) | Design |
| DS-02 | Revisão visual spec x código em [visual-review.md](../design/visual-review.md), sem comparação com o Figma | Design |

## Decisões vigentes

- Stack: React Router, Tailwind v4 com componentes próprios, `fetch` e hooks próprios. Sem dependência nova sem decisão do usuário.
- Sem login e sem histórico de runs (não há `GET /runs`). `passed` compara bodies, não status HTTP nem sucesso de negócio.
- Deltas: B − A em DUAL; AFTER − BEFORE em SINGLE. No DUAL, `before`/`after` do diff ficam neutros, sem mapear para A/B.
- SINGLE só continua por ação explícita. Run `RUNNING` atualiza só por botão manual, sem polling.
- `suite_id` na run é link para a suite, sem GET extra. `created_at` no locale do navegador com fallback ao valor original.
- Mensagens 4xx do backend são mantidas. Erros 5xx e de rede não expõem URL, stack nem corpo bruto.
- Extractors são apenas persistidos. Listas `null` viram `[]`. 204 não é parseado.
- Docker: nginx, porta `4173:80`, `VITE_API_BASE_URL` em build-time (padrão `http://localhost:8080`). Rebuild: `docker compose --env-file .env.example up --build -d --force-recreate`.
- **CORS:** tratado pelo Backend, na sessão daquele repositório (decisão do usuário, 2026-10-16). Sem proxy no nginx e sem mudança no frontend.
- **Testes:** Vitest + Testing Library + jsdom, com `fetch` substituído e sem rede. E2E adiado.
- Os testes do front usam mock local em loopback, nunca a API real.

## Pendências abertas

1. **CORS** bloqueou o uso real do app contra a API local no teste de 2026-10-08 (sem `Access-Control-Allow-Origin`; preflight respondeu 405). O código do `shadow_api` já tem `corsMiddleware`, e a instância testada pode estar desatualizada. O usuário acompanha na sessão do backend; a correção ainda não foi confirmada aqui.
2. **Validação contra a API real** nunca foi feita; só mock.
3. **Testes automatizados:** etapa 1 entregue (FE-09, Vitest, `npm.cmd run test`). Faltam páginas de suites/steps, ConfirmDialog, NewRunPage e E2E.
4. **Revisão visual (DS-02):** spec x código feita ([visual-review.md](../design/visual-review.md)); ajustes viraram a FE-10 proposta. DS-02 aceita sem Figma por decisão do usuário (assento View não permite o MCP); comparação com o Figma fica como melhoria futura.
5. **Acessibilidade:** não houve axe nem leitor de tela real; ordem de tab só por amostragem.
6. **Contrato:** o Backend precisa confirmar se `before`/`after` do DUAL correspondem a A/B.
7. **Run DUAL abandonada:** sair da tela durante um DUAL síncrono aborta a espera; a run pode existir sem o usuário saber o ID.
8. **Reordenar steps** usa 2 PUTs não atômicos; falha parcial recarrega a lista.
9. **Versionamento:** repositório git criado em 2026-11-09 (branch `main`) com `.gitignore`, publicado no GitHub como repositório privado [MatheusLigieri/shadow_api_fe](https://github.com/MatheusLigieri/shadow_api_fe) (remoto `origin`). Sem CI.

## Como retomar

- **Claude Code:** [CLAUDE.md](../../CLAUDE.md) é carregado automaticamente; a sessão principal é o Owner. Subagentes em `.claude/agents/` (`design`, `frontend`, `infra`) trabalham em duas fases: plano somente leitura e execução com permissões aprovadas. O relatório volta direto ao Owner.
- **Copilot (histórico):** sessões do Owner, Front-End, Design e Infra citadas em [agent-protocol.md](./agent-protocol.md). Ficam como histórico; o `context/` é a memória compartilhada.
- O Owner pergunta ao usuário (com recomendação) antes de decidir escopo, UX, arquitetura ou dependências, e não inicia nova tarefa sem liberação.

## Armadilhas do ambiente (Windows)

- PowerShell 5.1: usar `npm.cmd`; `npm.ps1` é bloqueado.
- Nunca regravar arquivos com `-replace`/`Set-Content` do PS 5.1: corrompe UTF-8. Usar as ferramentas de edição.
- Validação interativa do front: script Node temporário em `%TEMP%` + mock `127.0.0.1:18080` + Vite `5199` + Chrome headless CDP `19222`; encerrar por PID e apagar temporários.
- Docker/Compose é sempre da Infra.

## Próximos passos sugeridos

1. Confirmar a correção do CORS no Backend e, depois, validar o fluxo completo contra a API real.
2. Fazer o plano somente leitura da FE-10 (ajustes da DS-02), após liberação do usuário.
3. Definir a próxima etapa de testes: páginas de suites/steps, ConfirmDialog, NewRunPage e E2E.
