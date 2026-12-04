# Shadow API — estado atual e retomada de sessão

**Atualizado em:** 2026-11-16
**Finalidade:** ponto de entrada para qualquer sessão nova (Claude Code ou Copilot) retomar o projeto sem depender do histórico das conversas. Ler este arquivo, depois [agent-protocol.md](./agent-protocol.md) e o fim do [project-log.md](./project-log.md).

## Resumo

Projeto **somente frontend** (SPA React + TypeScript + Vite) para a Shadow API, que compara respostas de suites HTTP em modo DUAL e SINGLE. O backend é externo; o contrato está em [backend-api.md](../backend/backend-api.md). **Entregues e aceitas:** FE-01..FE-09, INF-01, DS-01 e DS-02. **Entregues, aguardando a validação local do usuário (sem commit):** DS-03 e FE-11, a migração visual para o `flyer-react`, que absorveu a FE-10. INF-02 (Docker com a pasta irmã) também entregue, aguardando validação. O app roda em Docker em `http://localhost:4173` com a migração (imagem de 2026-11-16).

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
| DS-03 | Spec visual no estilo flyer em [flyer-visual-spec.md](../design/flyer-visual-spec.md) (aguarda validação do usuário) | Design |
| FE-11 | Migração para o `flyer-react`, Tailwind removido, FE-10 absorvida, 76 testes (aguarda validação do usuário) | Front-End |
| INF-02 | Dockerfile em 3 estágios (o flyer-react é compilado na imagem), Compose com `additional_contexts` (aguarda validação do usuário) | Infra |

## Decisões vigentes

- Stack: React Router; UI com `flyer-react` (dependência `file:../flyer-stylesheet/react`, instalada como cópia via `install-links=true` no `.npmrc`) e componentes próprios com as classes do flyer; `fetch` e hooks próprios. Sem dependência nova sem decisão do usuário. Cada mudança no flyer exige `npm.cmd run build` em `../flyer-stylesheet/react` e repetir o `npm.cmd install ../flyer-stylesheet/react`.
- Sem login e sem histórico de runs (não há `GET /runs`). Com o PR #6 do backend, `passed` compara status e body; headers diferentes aparecem, mas não reprovam. Não indica sucesso de negócio.
- Deltas: B − A em DUAL; AFTER − BEFORE em SINGLE. `before` = A e `after` = B em DUAL (confirmado no PR #6); BEFORE/AFTER em SINGLE.
- SINGLE só continua por ação explícita. Run `RUNNING` atualiza só por botão manual, sem polling.
- `suite_id` na run é link para a suite, sem GET extra. `created_at` no locale do navegador com fallback ao valor original.
- Mensagens 4xx do backend são mantidas. Erros 5xx e de rede não expõem URL, stack nem corpo bruto.
- Extractors são apenas persistidos. Listas `null` viram `[]`. 204 não é parseado.
- Docker: nginx, porta `4173:80`, `VITE_API_BASE_URL` em build-time (padrão `http://localhost:8080`). O build exige o `flyer-stylesheet` na pasta irmã (ou em `FLYER_STYLESHEET_DIR`) e Compose ≥ 2.17; o flyer-react é compilado dentro da imagem. Rebuild: `docker compose --env-file .env.example up --build -d --force-recreate`.
- **CORS:** tratado pelo Backend, na sessão daquele repositório (decisão do usuário, 2026-10-16). Sem proxy no nginx e sem mudança no frontend.
- **Testes:** Vitest + Testing Library + jsdom, com `fetch` substituído e sem rede. E2E adiado.
- Os testes do front usam mock local em loopback, nunca a API real.

## Pendências abertas

1. **CORS** bloqueou o uso real do app contra a API local no teste de 2026-10-08 (sem `Access-Control-Allow-Origin`; preflight respondeu 405). O código do `shadow_api` já tem `corsMiddleware`, e a instância testada pode estar desatualizada. O usuário acompanha na sessão do backend; a correção ainda não foi confirmada aqui.
2. **Validação contra a API real** nunca foi feita; só mock.
3. **Testes automatizados:** etapa 1 entregue (FE-09, Vitest, `npm.cmd run test`). Faltam páginas de suites/steps, ConfirmDialog, NewRunPage e E2E.
4. **Revisão visual (DS-02):** spec x código feita ([visual-review.md](../design/visual-review.md)); ajustes viraram a FE-10 proposta. DS-02 aceita sem Figma por decisão do usuário (assento View não permite o MCP); comparação com o Figma fica como melhoria futura.
5. **Acessibilidade:** não houve axe nem leitor de tela real; ordem de tab só por amostragem.
6. **Contrato (resolvida em 2026-12-02):** `before` = A e `after` = B em DUAL, confirmado no PR #6 do `shadow_api` (branch `feat/compare-status-headers`, ainda sem merge).
7. **Run DUAL abandonada:** sair da tela durante um DUAL síncrono aborta a espera, e a run pode existir sem que o usuário saiba o ID. Desde o PR #2 do `shadow_api`, o backend grava essa run como `FAILED` em vez de deixá-la em `RUNNING`.
12. **Status FAILED (FE-13, 2026-12-01):** implementado sem commit; 83/83 testes passam.
    - **Exibição:** tarja ink "Falhou", aviso laser com o `error` cru em mono e diffs parciais com uma nota.
    - **Spec:** a DS-05 registra isso nas specs.
    - **Contrato:** o `backend-api.md` já tem `FAILED` e `error`, mas ainda não descreve `Diff.before`/`Diff.after` (`ComparedResponse`).
    - **Limitações:** `role="alert"` anuncia o aviso ao abrir uma run FAILED antiga, e o bloco do erro não tem altura máxima.
8. **Reordenar steps** usa 2 PUTs não atômicos; falha parcial recarrega a lista.
9. **Versionamento:** repositório git criado em 2026-11-09 (branch `main`) com `.gitignore`, publicado no GitHub como repositório público (era privado; tornado público em 2026-12-04, a pedido do usuário) [MatheusLigieri/shadow_api_fe](https://github.com/MatheusLigieri/shadow_api_fe) (remoto `origin`). Sem CI.
10. **Migração para o `flyer-react`:** DS-03 e FE-11 entregues e conferidas pelo Owner (build verde, 76/76 testes, sem Tailwind), **sem commit**, aguardando a validação do usuário no working tree. INF-02 entregue: smoke OK (`/`, `/suites/1` e `/runs/abc` = 200; tokens do flyer no CSS do container; contexto do flyer de cerca de 63 kB, sem `node_modules` do host). Risco: o catálogo do flyer (`node tools/serve.mjs`) usa a 4173 por padrão e já foi reiniciado por outra sessão; deve rodar em outra porta.
11. **Layout (DS-04 e FE-12, 2026-11-16):** a SPA voltou ao layout pré-migração (`1b17cf5`) com a identidade e os componentes do flyer, num layout compacto, sem hero e sem faixa.
    - Entregue sem commit, aguardando a validação do usuário. Container refeito.
    - Em 360 px, o "Continuar e comparar AFTER" fica em 998 px, aceito pelo usuário.
    - Os 4 desvios da FE-11 foram aceitos.
    - Pendente: a DS-04 registrar três detalhes da implementação (pares lado a lado até 40rem, DiffCard como `li`, `p.results-summary`).
    - Pendente: um `diff_json` vazio aparece como "JSON inválido".
    - O `npm audit` aponta 1 vulnerabilidade moderada.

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

1. O usuário valida a migração (DS-03, FE-11, INF-02) no working tree e decide o commit.
2. Confirmar a correção do CORS no Backend e, depois, validar o fluxo completo contra a API real.
3. Definir a próxima etapa de testes: páginas de suites/steps, ConfirmDialog, NewRunPage e E2E.
