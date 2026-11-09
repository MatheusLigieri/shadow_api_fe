# Shadow API — registro de acontecimentos

Registro cronológico das decisões, mudanças de escopo, alinhamentos, bloqueios e marcos do projeto. Manter as entradas em ordem cronológica; não apagar decisões antigas, registrar uma nova entrada quando forem alteradas. Atualizar este arquivo quando houver um acontecimento relevante para produto ou execução do time, não a cada atividade rotineira.

## Entradas

### 2026-10-06 — Definição inicial do frontend

- **Tipo:** decisão de tecnologia e escopo
- **Acontecimento:** stack do frontend definida com participação do usuário.
- **Decisões:** React + TypeScript + Vite (SPA); React Router; Tailwind CSS com componentes próprios; `fetch` com hooks próprios, sem TanStack Query ou Axios.
- **Testes:** estratégia e ferramentas adiadas; decidir antes de iniciar a implementação de testes.
- **Escopo:** criado o backlog inicial de frontend em [frontend-tasks.md](../frontend/frontend-tasks.md), alinhado à especificação existente e ao contrato do backend.
- **Limites confirmados:** sem autenticação funcional, histórico de runs, operações de suites não suportadas ou visualização de snapshots não expostos pela API.

### 2026-10-06 — Acompanhamento e comunicação do projeto

- **Tipo:** processo de coordenação
- **Acontecimento:** criados este registro cronológico e um resumo compartilhável para o time.
- **Artefato:** [team-brief.md](./team-brief.md).

### 2026-10-06 — Direcionamento do agente Front-End

- **Tipo:** coordenação e processo de implementação
- **Acontecimento:** definida a primeira tarefa a ser encaminhada ao agente Front-End: FE-01, inicializar a aplicação e a navegação.
- **Decisão/impacto:** o agente deve confirmar toda dúvida com o usuário antes de tomar decisão não documentada; não deve iniciar a próxima tarefa sem novo direcionamento do owner.
- **Referência:** [diretrizes técnicas do agente](../frontend/frontend-agent-technical-guidelines.md).

### 2026-10-06 — Referência visual inicial de Design

- **Tipo:** referência de design e coordenação
- **Acontecimento:** usuário compartilhou o desenho inicial do produto no Figma Slides.
- **Responsabilidade:** Design cria e mantém o Figma; o arquivo é referência visual inicial, não substitui especificações funcionais nem contrato da API.
- **Referência:** [Shadow API — Visão do Produto no Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0).

### 2026-10-06 — Conclusão de FE-01

- **Tipo:** marco de implementação
- **Acontecimento:** criada a base SPA em React + TypeScript + Vite, com Tailwind CSS v4, React Router, rotas iniciais, fallback, configuração central da URL da API e componentes visuais compartilhados.
- **Decisões confirmadas:** npm e Tailwind CSS v4; a estrutura visual usa como referência inicial o slide do Figma, respeitando a precedência das especificações funcionais e do contrato backend.
- **Escopo:** as rotas estão preparadas como telas-base; integração com a API e fluxos funcionais permanecem para as tarefas posteriores do backlog.
- **Validação:** instalação npm sem vulnerabilidades reportadas, build de produção e verificação headless de renderização das rotas e do link de saída do fallback.

### 2026-10-06 — Reorganização de `context/` por responsabilidade

- **Tipo:** coordenação e processo
- **Acontecimento:** documentos separados em `owner/`, `design/`, `frontend/`, `backend/` e `infra/`, com índice em [README.md](../README.md).
- **Decisão/impacto:** cada área tem responsável; anotações do owner ficam isoladas em `owner/`. Caminhos dos documentos mudaram; links internos foram atualizados.
- **Infra:** o usuário aprovou um agente dedicado de Infra/DevOps (Docker, Docker Compose, ambientes, CI/CD). Conversa “Infra” criada, aguardando direcionamento; edita apenas `context/infra/`.

### 2026-10-06 — Escopo: somente frontend

- **Tipo:** mudança de escopo
- **Acontecimento:** usuário confirmou que o projeto é, inicialmente, somente frontend.
- **Decisão/impacto:** não haverá agente de backend; o backend é externo e `context/backend/` guarda só o contrato consumido. Infra fica restrita ao frontend (Docker/Compose da SPA, variáveis de ambiente, CI se aprovado).
- **Referências:** [índice](../README.md), [escopo de infra](../infra/README.md).

### 2026-10-06 — Protocolo de comunicação entre agentes

- **Tipo:** processo
- **Acontecimento:** usuário exigiu que todo agente notifique o Owner ao concluir tarefas e peça permissão de execução ao Owner, que repassa ao usuário.
- **Decisão/impacto:** definido [agent-protocol.md](./agent-protocol.md). Limite: avisos de aprovação nativos da ferramenta vão direto ao usuário e não passam pelo Owner; o protocolo depende de cada agente cumpri-lo.

### 2026-10-06 — API: ambiente e CORS

- **Tipo:** decisão
- **Acontecimento:** Infra levantou dúvidas sobre ambientes da API e CORS.
- **Decisão/impacto:** só existe o ambiente local (`http://localhost:8080`). CORS: o usuário decidiu assumir que o backend está correto e não tratar o assunto agora; sem proxy e sem pedido ao backend.
- **Observação informativa:** um teste do Owner contra a API local não encontrou headers `Access-Control-*` (preflight `OPTIONS` retornou `405`). Se erros de CORS aparecerem no navegador, reabrir a decisão com o usuário.
- **Referência:** [escopo de infra](../infra/README.md).

### 2026-10-06 — Primeira tarefa da Infra

- **Tipo:** direcionamento
- **Acontecimento:** usuário escolheu como primeira tarefa da Infra o Dockerfile + Docker Compose do frontend (INF-01).
- **Decisão/impacto:** a SPA já existe no repositório (FE-01 em fechamento); Infra pode começar. Sem CI/CD e sem API/Postgres no Compose.
- **Referência:** [infra-tasks.md](../infra/infra-tasks.md).

### 2026-10-06 — INF-01: decisões e aprovação

- **Tipo:** decisão e permissão
- **Decisões:** nginx; porta `4173:80`; base URL em build-time (`VITE_API_BASE_URL`, sem alterar a SPA); npm `ci` com Node 22 LTS.
- **Permissão:** usuário aprovou criar `Dockerfile`, `docker-compose.yml`, `.dockerignore` e `nginx.conf` na raiz e executar apenas `config`, `up --build -d`, teste HTTP e `down` do Compose do frontend.
- **Referência:** [infra-tasks.md](../infra/infra-tasks.md).

### 2026-10-06 — Conclusão de INF-01

- **Tipo:** marco
- **Acontecimento:** Infra entregou Dockerfile (Node 22 + npm ci, Nginx), docker-compose.yml (frontend em 4173:80), .dockerignore e nginx.conf (fallback SPA). Validado: config, up --build, GET /suites/<id> = 200, down com cleanup.
- **Decisão/impacto:** sem mudanças na SPA; sem API/Postgres/proxy/CORS/CI.
- **Referência:** [infra-tasks.md](../infra/infra-tasks.md)

### 2026-10-06 — FE-01 aceito; FE-02 e DS-01 liberadas

- **Tipo:** coordenação
- **Acontecimento:** Owner aceitou o FE-01; usuário liberou FE-02 (camada de API) ao Front-End e DS-01 (estados das telas) ao Design.
- **Responsável/próxima ação:** aguardar plano/dúvidas e notificações de conclusão.

### 2026-10-06 — Conclusão de FE-02

- **Tipo:** marco de implementação
- **Acontecimento:** criada a camada de API em src/api/ (types, errors, client, suites, steps, runs, index) com 12 operações, AbortSignal opcional, null→[], 204 sem body e ApiRequestError (network/http/invalid-response).
- **Validação:** build OK e script temporário com fetch simulado (28 checks), removido ao fim. Sem chamadas reais à API; sem dependências novas.
- **Decisão/impacto:** mensagens 4xx usam o campo error do backend quando existe; 5xx sempre genérico. Hook fica para FE-03.

### 2026-10-06 — Conclusão de DS-01

- **Tipo:** marco
- **Acontecimento:** Design entregou [screen-states.md](../design/screen-states.md) com estados de loading/vazio/erro/sucesso e confirmações de todas as telas.
- **Decisão/impacto:** Run RUNNING tem botão manual Atualizar status (GET /runs/:id), sem polling; em falha mantém dados visíveis. Figma não acessado (ferramentas indisponíveis): revisão visual futura pendente.

### 2026-10-06 — Conclusão de FE-03

- **Tipo:** marco de implementação
- **Acontecimento:** /suites lista (skeleton, vazio, erro com retry) e cria suites (formulário inline, validação de nome, trim, anti-duplo envio, navegação para /suites/:id). Novos: hooks useRequest e useSubmit, componente Skeleton; ajustes mínimos em Button e TextField.
- **Validação:** build OK e 26 checks interativos com mock local e Chrome headless. API real (localhost:8080) não testada ponta a ponta.

### 2026-10-06 — Conclusão de FE-04

- **Tipo:** marco de implementação
- **Acontecimento:** /suites/:suiteId com detalhe da suite e CRUD de steps (formulário inline, PUT completo preservando extractors, Subir/Descer com 2 PUTs, remoção com diálogo modal) e ação Executar suite para /runs/new?suiteId=.
- **Validação:** build OK e 37 checks interativos com mock local. Incidente de codificação (acentos) detectado e corrigido pelo próprio agente. API real não testada.
- **Limitações conhecidas:** refetch após falha parcial de reorder volta ao skeleton; sem controle de concorrência no contrato.

### 2026-10-06 — Conclusão de FE-05

- **Tipo:** marco de implementação
- **Acontecimento:** /runs/new com seleção de suite (?suiteId= ou seletor), modo DUAL/SINGLE, validação de presença, POST /runs/dual e /runs/single/start, estado pendente sem duplo envio e navegação para /runs/:id.
- **Validação:** build OK e 24 checks interativos com mock local. API real não testada.
- **Limitação conhecida:** sair da tela durante um DUAL aborta a espera no cliente; a run pode existir no backend sem o usuário saber o ID (não há GET /runs).

### 2026-10-08 — Retomada do backlog: FE-06

- **Tipo:** coordenação
- **Acontecimento:** usuário pediu para seguir com as tarefas; FE-06 (estado da run e fluxo SINGLE) encaminhada ao Front-End, aguardando plano, dúvidas e permissões antes da execução.
- **Escopo:** inclui consulta da run, atualização manual de RUNNING sem polling e continuação explícita de SINGLE; FE-07 (resultados/diffs) permanece fora desta etapa.

### 2026-10-08 — CORS observado no teste local

- **Tipo:** observação técnica
- **Acontecimento:** navegador em http://localhost:4173 confirmou bloqueio CORS ao chamar http://localhost:8080/suites; GET não retorna Access-Control-Allow-Origin e OPTIONS responde 405 sem cabeçalhos CORS.
- **Decisão/impacto:** nenhuma alteração no frontend ou backend foi solicitada; CORS segue fora da tarefa FE-06 e qualquer correção exige direcionamento/autorização próprios.

### 2026-10-08 — Aprovação do plano de FE-06

- **Tipo:** decisão e autorização
- **Decisões:** FE-06 cobre estado/metadados; diffs e associação a steps ficam para FE-07. Mostrar suite_id como link sem GET extra; formatar created_at no locale com fallback ISO/original; tratar Run inválida em 200 de continue como resposta inesperada, preservar WAITING_USER e permitir retry; confiar nos tipos do contrato.
- **Permissões:** aprovadas A–C da FE-06: arquivos em src/pages/ e src/components/ conforme solicitado, build e teste interativo com mock local. API real, dependências e edições fora de src não aprovadas.

## 2026-10-08 — FE-06 concluída e aceita

- Front-End entregou `RunPage.tsx` (estado da run, metadados, atualização manual, fluxo SINGLE com continuação explícita). Build OK e 14 verificações com mock local OK; sem dependências novas e sem API real.
- Ajuste de responsabilidade: rebuild/restart do Docker é da Infra. Regra registrada no `agent-protocol.md`.
- Rebuild do Compose solicitado à Infra para incluir a FE-06.

## 2026-10-08 — Aprovação do plano de FE-07

- Usuário aprovou o plano: resultados na página da run, cards por position, resumo neutro, deltas +/−/0 com cores neutras, sem botão de atualizar. Dúvida 2: before/after neutros, sem mapear para A/B.
- Edição de robustez feita pelo Front-End na FE-06 durante a fase só-leitura foi mantida; reforçado que ações sem aprovação não se repetem.
- Permissões A–C aprovadas (src/pages/run/, build, mock local).

## 2026-10-08 — FE-07 concluída e aceita

- Front-End entregou resultados/diffs em /runs/:id (ResultsSection, DiffCard, diffModel). Build OK e 26 verificações com mock local OK; sem dependências novas, sem API real, Docker ou sessões auxiliares.
- before/after do DUAL permanecem neutros (sem mapear para A/B); pendência de contrato para o Backend, se quiserem mapear.
- Próximo: FE-08 (polimento) e rebuild do Compose pela Infra.

## 2026-10-08 — Aprovação do plano de FE-08

- Usuário aprovou o plano de polimento (a11y WCAG AA por checagens próprias, viewports 360/1280, ajuste de contraste, foco no primeiro erro, ConfirmDialog próprio com trap de foco, created_at no locale do navegador).
- Permissões A–C aprovadas; mudança de comportamento/UX exige consulta ao Owner.

## 2026-10-08 — FE-08 concluída e aceita

- Polimento: overflow horizontal corrigido (360/1280 px), contraste do rodapé, alvos de toque, retorno de foco do ConfirmDialog. Sem mudança de fluxo. Build OK; auditoria final com 0 problemas nos 2 viewports.
- Limitações: sem axe/leitor de tela real; ordem de tab por amostragem.
- Backlog FE-01..FE-08 completo. Rebuild do Compose solicitado à Infra.

## 2026-10-14 — Estrutura de agentes levada para o Claude

- Usuário conectou o Claude e pediu levar toda a estrutura de agentes para lá. Criados: `CLAUDE.md` (sessão principal = Owner, fontes de verdade, decisões vigentes), subagentes `.claude/agents/{design,frontend,infra}.md` e a skill `.claude/skills/project-owner-orchestration/` (cópia).
- Subagentes devolvem relatório ao Owner e trabalham em duas fases (plano somente leitura; execução com permissões aprovadas). Registrado em `agent-protocol.md` §4.
- Originais do Copilot (`.github/skills`, sessões) mantidos como histórico.

## 2026-10-15 — Context consolidado para troca de sessão

- Criado `context/owner/status.md` (estado atual, entregas aceitas, decisões vigentes, pendências, como retomar, armadilhas do ambiente e próximos passos). Referenciado no `CLAUDE.md` e no índice `context/README.md`.
- Atualizados: `team-brief.md` (MVP concluído, próximos alinhamentos), `frontend-tasks.md` (status geral), `infra/README.md` e `infra-tasks.md` (INF-01 concluída, comando de rebuild com `--force-recreate`, smoke test), `design/README.md` e `screen-states.md` (DS-01 concluída, revisão visual pendente).
- Qualquer sessão nova (Claude Code ou Copilot) deve começar por `context/owner/status.md`.

## 2026-10-16 — CORS será tratado pelo Backend

- **Tipo:** decisão
- **Acontecimento:** leitura do repositório `D:\repos\shadow_api` mostrou `corsMiddleware` (Allow-Origin `*`, OPTIONS → 204) com teste e README. O bloqueio de 2026-10-08 provavelmente veio de instância antiga da API.
- **Decisão/impacto:** usuário escolheu resolver o CORS no Backend, pela sessão própria daquele repositório. Sem proxy no nginx e sem mudança no frontend.
- **Responsável/próxima ação:** usuário/Backend; depois, validar o fluxo completo contra a API real (pendência 2 do status).

## 2026-10-16 — Skill atualizada e planos de FE-09/DS-02 pedidos

- Skill `project-owner-orchestration` recebeu as lições recentes (operação de ambiente com um único dono, sem sessões auxiliares, plano só-leitura sem edições, proteger encoding). Cópias em `.claude/skills/` e `.github/skills/` idênticas.
- Usuário liberou os próximos itens. Pedidos planos somente leitura: FE-09 (estratégia de testes automatizados, Front-End) e DS-02 (revisão visual contra o Figma, Design). Nenhuma execução aprovada ainda.

## 2026-10-16 — Aprovação dos planos de FE-09 e DS-02

- **FE-09:** usuário aprovou Vitest + Testing Library + jsdom (devDependencies com `^`), testes junto do código, `tsconfig.test.json` checado pelo `tsc -b`. Escopo da etapa 1: models, camada de API com `fetch` substituído, hooks e fluxos críticos de RunPage/RunForm. Sem meta de cobertura, sem Playwright e sem testes no Docker/CI por ora. Permissões P1–P4 aprovadas (npm view, npm install -D dos 6 pacotes, config + testes, `npm.cmd run test`/`build`).
- **Desvio:** na fase de plano da FE-09, o Front-End rodou um comando Bash só de leitura; nada foi alterado. Regra reforçada.
- **DS-02:** permissões A (Figma somente leitura no arquivo da visão do produto), B (`context/design/visual-review.md`) e C (ajustes de spec em `context/design/`) aprovadas. Decisões de UX: `/login` só no Figma (fora do MVP); ID da run visível e copiável, com h1 de identidade e status em badge; BEFORE/AFTER no SINGLE e nota neutra no DUAL (mapeamento A/B não confirmado); botão destrutivo próprio na remoção; atalho "Voltar para a suite" na run ("Nova run desta suite" não aprovado). Divergência apenas visual do Figma vira proposta, sem aplicação automática.
- **Responsável/próxima ação:** Front-End executa FE-09; Owner lê o Figma (o subagente Design não tem as ferramentas do Figma) e repassa ao Design, que executa a DS-02. Mudanças de código da DS-02 viram tarefa FE posterior.

## 2026-10-16 — FE-09 aceita; DS-02 parcial

- **FE-09 concluída e aceita:** Vitest 5.0.5 + Testing Library + jsdom ^29 (a 30.x exige Node ≥ 22.22.2; local é 22.14.0). 73 testes em 10 arquivos, sem rede. Owner reexecutou `npm.cmd run test` (73/73) e `npm.cmd run build` (OK). Desvio menor: `node -v` rodado fora da lista P1, só leitura. Sem bugs encontrados. Testes agora são checados pelo `tsc -b` (inclusive no build do Docker).
- **DS-02 parcial:** revisão spec x código registrada em `context/design/visual-review.md` (13 achados) e decisões de UX aplicadas na spec e no screen-states. Figma bloqueado: o MCP exige acesso de edição ao arquivo.
- **Próximo:** FE-10 proposta no backlog (ajustes da DS-02); dúvidas D1–D4 do Design aguardam o usuário.

## 2026-10-16 — DS-02 encerrada sem Figma

- **Tipo:** decisão
- **Acontecimento:** novo teste do MCP do Figma falhou de novo; a conta do usuário tem assento View no plano Grupo SBF, e o MCP exige acesso de edição com assento Dev/Full.
- **Decisão/impacto:** usuário decidiu seguir sem o Figma. A DS-02 é aceita com a revisão spec x código (`context/design/visual-review.md`) como referência; comparação com o Figma fica como melhoria futura (assento Dev/Full ou exportação PNG).
- **Próxima ação:** plano somente leitura da FE-10.

## 2026-11-05 — Documentação do Owner atualizada

- **Tipo:** coordenação
- **Acontecimento:** verificação da estrutura do projeto, só de leitura, encontrou documentos defasados em testes, CORS e backlog. Também constatou que a pasta não é um repositório git e não tem `.gitignore`.
- **Decisão/impacto:** com aprovação do usuário, `CLAUDE.md`, `status.md`, `team-brief.md` e `context/README.md` foram alinhados às decisões já registradas. Sem mudança de código nem decisão nova; a correção do CORS segue sem confirmação neste repositório.
- **Responsável/próxima ação:** usuário decide sobre o versionamento e a liberação da FE-10.
- **Referências:** [status.md](./status.md)

## 2026-11-09 — Repositório git criado

- **Tipo:** decisão
- **Acontecimento:** a pedido do usuário, `git init -b main` na raiz e criação do `.gitignore`, que ignora `node_modules/`, `dist/`, `coverage/`, `*.tsbuildinfo`, `.env*` (exceto `.env.example`), logs, `.claude/settings.local.json` e arquivos de IDE e do sistema operacional.
- **Decisão/impacto:** o projeto passa a ser versionado. `git status` mostrou só `dist/` e `node_modules/` ignorados. Ainda não há commit nem remoto. O `.dockerignore` já excluía `.git`, então o build do Docker não muda.
- **Responsável/próxima ação:** usuário libera o commit inicial e decide sobre o remoto.
- **Referências:** [status.md](./status.md)

## 2026-11-09 — Repositório publicado no GitHub

- **Tipo:** decisão
- **Acontecimento:** a pedido do usuário, commit inicial na `main` e criação do repositório privado `MatheusLigieri/shadow_api_fe`, com o mesmo nome da pasta, configurado como remoto `origin` e com push feito.
- **Decisão/impacto:** visibilidade privada, escolhida pelo usuário. Sem CI, branch protection nem colaboradores.
- **Referências:** https://github.com/MatheusLigieri/shadow_api_fe

## Modelo para novas entradas

### AAAA-MM-DD — Título curto

- **Tipo:** decisão, mudança de escopo, marco, bloqueio ou coordenação
- **Acontecimento:** o que ocorreu, em termos verificáveis.
- **Decisão/impacto:** decisão tomada e o que muda no produto ou plano; indicar “sem decisão” se for apenas informativo.
- **Responsável/próxima ação:** pessoa ou time responsável e próximo passo, se aplicável.
- **Referências:** links relativos para documentos, tarefas ou entregáveis relacionados.
