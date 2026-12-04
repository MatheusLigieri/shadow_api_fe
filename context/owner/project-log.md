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

## 2026-11-10 — Migração para o flyer-stylesheet em espera

- **Tipo:** bloqueio
- **Acontecimento:** o usuário pediu para trocar a estrutura do front pelo template `flyer-stylesheet` (`D:\repos\flyer-stylesheet`, repositório `MatheusLigieri/flyer-stylesheet`). Leitura do Owner: é uma biblioteca de CSS puro, sem build nem React, com tokens, base, layout, componentes e um `flyer.js` opcional (faixa, dialog, abas). Hoje o front usa Tailwind em 20 arquivos.
- **Decisão/impacto:** a migração espera a biblioteca ter suporte a React. Quando for retomada, o Tailwind será removido ao final. Ficam sem decisão: escopo, forma de trazer a biblioteca, carga da fonte Archivo, uso do `flyer.js` e se a FE-10 é absorvida. Nenhuma mudança de código.
- **Responsável/próxima ação:** usuário avisa quando o `flyer-stylesheet` tiver suporte a React; então o Owner pede os planos a Design e Front-End.
- **Referências:** [status.md](./status.md)

## 2026-11-16 — Migração para o flyer-react destravada

- **Tipo:** decisão
- **Acontecimento:** o commit `3ff8337` do `flyer-stylesheet` criou `react/`, o pacote `flyer-react` 0.1.0 (privado, peer React ≥ 18, build com Vite 8 e Node 20.19+/22.12+). O `dist/` não é versionado, e o CSS vem de `../flyer/`. Componentes: layout, marca, ações, página, conteúdo, interação (Dialog controlado, Tabs, Disclosure, Notice) e formulário (Field com ARIA ligado).
- **Decisão/impacto:** o usuário escolheu: (1) dependência local da pasta irmã, `npm install ../flyer-stylesheet/react`, contra a recomendação de copiar o fonte; (2) identidade flyer completa, com hero, faixa e lasers, contra a recomendação de uma versão sóbria; (3) Archivo pelo Google Fonts; (4) FE-10 absorvida na migração. Segue valendo: o Tailwind sai ao final.
- **Riscos registrados:** o build no Docker só enxerga esta pasta e precisa da pasta irmã; o `dist/` do flyer-react precisa ser gerado antes do install; risco de React duplicado no pacote linkado; quem clonar o repo precisa também do `flyer-stylesheet`.
- **Responsável/próxima ação:** Owner pede os planos somente leitura de DS-03 (Design), FE-11 (Front-End) e INF-02 (Infra).
- **Referências:** [status.md](./status.md)

## 2026-11-16 — Planos de DS-03, FE-11 e INF-02 recebidos

- **Tipo:** coordenação
- **Acontecimento:** os três planos chegaram, somente leitura. Nenhum arquivo foi editado e nenhum comando foi rodado pelos agentes.
  - **DS-03 (Design):** mapeamento tela a tela (hero curto com lasers em todas as telas; faixa só em `/suites`; tarjas para estado da run e `passed`; `Notice` no lugar dos tons atuais), 14 lacunas com solução e 14 dúvidas. Reavaliou a DS-02: DS02-12 cai, DS02-04/05 mudam de solução, o resto continua. Novos achados N1–N6, entre eles caixa alta nos rótulos, região viva ruidosa no aviso de execução real, diff rolável sem foco, falta de skip link e borda dos campos com contraste de 2,4:1 (abaixo dos 3:1 da WCAG 1.4.11).
  - **FE-11 (Front-End):** 8 passos (biblioteca, fundação, componentes base, layout, páginas, testes, remoção do Tailwind, docs). Achados: o jsdom não implementa `showModal`; `Input`/`Button` do flyer não aceitam `ref` no tipo; `Topbar`/`TopbarLink`/`Button href` são `<a>` puros (recarregam a página); `.grid` do flyer colide com o Tailwind na transição; só 2 dos 10 arquivos de teste renderizam UI.
  - **INF-02 (Infra):** Compose `additional_contexts` (≥ 2.17) com estágio que compila o flyer-react na imagem e copia só `package.json` + `dist`; variável opcional `FLYER_STYLESHEET_DIR`. Executar depois que a FE-11 instalar a dependência.
- **Decisão/impacto:** sem decisão ainda. Conflitos entre os planos e as escolhas do usuário levados a ele: faixa só em `/suites` × identidade completa; overrides de densidade; botão destrutivo só com contorno laser (a DS-02 previa vermelho/rose). Instalação: o Front-End recomenda `install-links=true` (cópia, sem React duplicado) e a Infra aceita os dois modos.
- **Responsável/próxima ação:** usuário aprova as recomendações ou ajusta; depois, execução na ordem DS-03 → FE-11 → INF-02.
- **Referências:** [status.md](./status.md)

## 2026-11-16 — Recomendações aprovadas; execução liberada

- **Tipo:** decisão
- **Acontecimento:** o usuário aprovou o pacote inteiro de recomendações dos três planos.
- **Decisão/impacto:**
  - **Design:** faixa só em `/suites`; overrides de densidade nas áreas de trabalho; botão destrutivo com contorno laser de 2 px, sem preenchimento; ConfirmDialog próprio com as classes `.dialog`, sem X nem clique fora, foco em Cancelar; hero curto em todas as telas, cartaz só para títulos fixos e display para o nome da suite; textos da faixa com termos do produto, sem metáfora nem "Lado A/B"; tarjas `passed` em outline/ink, nunca vermelho; estados da run em outline/accent/ink; avisos em accent/ink/laser, sem âmbar; `--color-rule-strong` sobrescrito para ≥ 3:1; topbar só com "Suites"; eyebrows removidos; diffs abertos; steps em linhas com fio (h3); skeleton com pulso sutil; DS-02 D1/D3/D4 conforme recomendado.
  - **Front-End:** `install-links=true` em `.npmrc` + `resolve.dedupe` como proteção; links via `useHref`/`useLinkClickHandler` e topbar montada no app; campos e ConfirmDialog próprios com classes do flyer; botão destrutivo em classe própria; polyfill de `showModal` + 2 ou 3 testes do ConfirmDialog; `Loading.tsx` removido; migração numa rodada com visual misto nos passos intermediários; validação interativa com o Google Fonts bloqueado; docs de `context/frontend/` atualizadas.
  - **Infra:** `additional_contexts` + `FLYER_STYLESHEET_DIR`; versão do flyer não fixada por enquanto; `node:22-alpine` mantido; execução depois da FE-11.
  - **Permissões aprovadas:** as listadas nos três planos, só para o que descrevem. Em `D:\repos\flyer-stylesheet`, só `git log`/`status` e o rebuild do `dist`.
- **Responsável/próxima ação:** Design executa DS-03; depois Front-End executa FE-11; depois Infra executa INF-02.
- **Referências:** [status.md](./status.md)

## 2026-11-16 — DS-03 e FE-11 entregues; INF-02 parcial

- **Tipo:** marco
- **Acontecimento:**
  - **Regra do usuário:** nada de commit nem push; ele valida no working tree local.
  - **DS-03:** `context/design/flyer-visual-spec.md` criado; `frontend-screen-spec.md`, `screen-states.md` e `visual-review.md` atualizados (13 achados da DS-02 reavaliados, novos DS03-N1..N7). O Owner conferiu que só `context/design/` mudou.
  - **FE-11:** `flyer-react` instalado como cópia (`.npmrc` `install-links=true`, `resolve.dedupe`), componentes e páginas migrados conforme a spec, ConfirmDialog próprio com 3 testes novos e polyfill de `showModal`, `Loading.tsx` removido, Tailwind desinstalado, docs de `context/frontend/` atualizadas. Validação interativa em 360/1280 px com o Google Fonts bloqueado, sem erros no console. O Owner reexecutou: build verde, 76/76 testes, nenhuma classe Tailwind restante, um único React no bundle.
  - **INF-02:** Dockerfile em 3 estágios (o flyer-react é compilado na imagem), Compose com `additional_contexts` e `FLYER_STYLESHEET_DIR`, docs de `context/infra/`. A imagem builda (Engine 28.2.2, Compose 2.37.1; contexto do flyer de cerca de 63 kB). O container não sobe: a 4173 é ocupada por `node tools/serve.mjs 4173` do `flyer-stylesheet`, que outra sessão do Claude reinicia; o Owner o encerrou duas vezes, com aprovação do usuário, e ele voltou.
- **Decisão/impacto:** DS-03 e FE-11 entregues, aguardando a validação do usuário. A stack muda de Tailwind para `flyer-react` (`CLAUDE.md`, `status.md` e `team-brief.md` atualizados). INF-02 parcial até o smoke.
- **Pendências:** smoke da INF-02; botão "Continuar e comparar AFTER" a cerca de 1226 px em 360 px; desvios conservadores da spec para o Design confirmar; 1 vulnerabilidade moderada no `npm audit`.
- **Responsável/próxima ação:** usuário libera a 4173 (ou move o catálogo para outra porta) e valida o working tree; Infra conclui o smoke.
- **Referências:** [status.md](./status.md), [flyer-visual-spec.md](../design/flyer-visual-spec.md)

## 2026-11-16 — INF-02 entregue

- **Tipo:** marco
- **Acontecimento:** com a 4173 liberada (o Owner encerrou, com aprovação do usuário, um terceiro catálogo do flyer, PID 472), a Infra subiu o container sem rebuild. Smoke da Infra e do Owner: `/`, `/suites/1` e `/runs/abc` responderam 200; o HTML tem `flyer-frame` e o link do Google Fonts; o CSS no container tem `--color-paper:#0b0b1f`; `shadow_api_fe-frontend-1` está Up em `4173->80`.
- **Decisão/impacto:** DS-03, FE-11 e INF-02 entregues, sem commit, aguardando a validação local do usuário.
- **Pendências:** catálogo do flyer em outra porta; 1 vulnerabilidade moderada no `npm audit`; versão do flyer sem pin (decidir com a CI); pendências de UX da FE-11 para o Design.
- **Referências:** [status.md](./status.md)

## 2026-11-16 — Backend local no ar e CORS confirmado

- **Tipo:** marco
- **Acontecimento:** a pedido do usuário, o Owner subiu o `shadow_api` com `docker compose up -d --build`, a partir do working tree da branch `fix/run-failed-status`, que tinha alterações não commitadas. `shadow-api` ficou em `8080` e `shadow-postgres` em `5432`. `/health` e `/suites` responderam 200. O preflight `OPTIONS /suites` com origem `http://localhost:4173` respondeu 204 com `Access-Control-Allow-Origin: *`.
- **Decisão/impacto:** o bloqueio de CORS (pendência 1) parece resolvido nessa instância. O fluxo completo pelo navegador ainda não foi validado.
- **Referências:** [status.md](./status.md)

## 2026-11-16 — Volta ao layout pré-migração com identidade flyer (DS-04/FE-12)

- **Tipo:** decisão
- **Acontecimento:** o usuário pediu para seguir o layout antigo proposto pelo designer, usando os elementos do flyer.
- **Decisão/impacto:**
  - A referência é a estrutura das telas no commit `1b17cf5`, que seguia a frontend-screen-spec.
  - Ficam do flyer-react os componentes, os tokens, a tipografia, as tarjas e os avisos.
  - Saem o hero grande, a faixa animada e as seções espaçadas de 56/48/32 px. O layout volta a ser compacto.
  - As decisões funcionais da DS-02 e da FE-10 continuam valendo.
- **Responsável/próxima ação:** Design (DS-04, spec) e Front-End (FE-12, código) estão na fase de plano, em paralelo.
- **Referências:** [flyer-visual-spec.md](../design/flyer-visual-spec.md)

## 2026-11-16 — DS-04 e FE-12 entregues

- **Tipo:** marco
- **Acontecimento:**
  - O usuário aprovou todas as recomendações:
    - "Nova suite" fica no cabeçalho da seção;
    - na run, a tarja e o ID ficam abaixo do h1, e as saídas no rodapé do cartão;
    - plano B para 360 px;
    - sem eyebrow;
    - cabeçalho antigo com rodapé;
    - largura de 72rem;
    - cartões `.surface`;
    - resumo dos resultados em uma linha;
    - os 4 desvios da FE-11 aceitos.
  - A DS-04 atualizou quatro specs em `context/design/`.
  - A FE-12 reaplicou a estrutura de `1b17cf5` com as classes e os tokens do flyer:
    - saíram Hero, Marquee, Stats e PageSection;
    - nenhuma dependência nova.
  - Conferência do Owner: build verde e 76/76 testes. O Front-End mediu sem overflow em 360 e 1280 px.
- **Decisão/impacto:**
  - Em 360 px, o "Continuar e comparar AFTER" foi de cerca de 1226 px para 998 px, com o plano B aplicado. A meta era cerca de 960 px.
  - O usuário decide entre aceitar e fazer mais um ajuste.
  - A DS-04 ainda precisa registrar três detalhes da implementação:
    - pares lado a lado até 40rem;
    - DiffCard como `li`;
    - `p.results-summary`.
- **Pendências:**
  - `diff_json` vazio aparece como "JSON inválido" com um bloco vazio. Esse comportamento já existia.
  - O path estreita nas linhas de step em 360 px.
- **Responsável/próxima ação:** Infra refaz o container. O usuário valida, sem commit.
- **Atualização (mesmo dia):**
  - A Infra refez o container. As rotas `/`, `/suites/1` e `/runs/abc` responderam 200, e o container está Up em `4173->80`.
  - O CSS servido ainda tem `.hero` e `.marquee`, mas essas regras vêm do `flyer-react.css` inteiro, não da SPA.
  - O usuário aceitou o "Continuar e comparar AFTER" em 998 px, numa tela de 360 px.

## 2026-12-01 — Status FAILED da run (FE-13)

- **Tipo:** decisão
- **Acontecimento:**
  - A sessão do backend repassou um pedido do usuário: o `shadow_api` (PR #2, `origin/main` 2905885) passou a devolver `FAILED`, com o campo opcional `error`.
  - O Owner conferiu o contrato no `openapi.yaml` e no `models.go` e atualizou o [backend-api.md](../backend/backend-api.md).
- **Decisão/impacto:** o usuário aprovou as recomendações:
  - **Estado:** rótulo "Falhou", com tarja ink.
  - **Aviso:** `Notice` laser "Execução falhou", com uma frase genérica e o `error` cru em bloco mono, rotulado "Detalhe técnico informado pelo serviço".
    - É uma exceção registrada à regra de não expor URL. A regra vale para erros HTTP do cliente; aqui o `error` é um dado de uma resposta 2xx.
  - **Resultados:** os diffs parciais aparecem com uma nota.
  - **Ações:** só as saídas, sem "Atualizar status" nem "Continuar".
  - **Fluxos que terminam em FAILED:** continue, atualização e criação que devolvem `FAILED` mostram a tela FAILED.
  - **Pendência 7:** muda, porque uma run DUAL abandonada agora termina `FAILED`.
- **Responsável/próxima ação:** Front-End executa a FE-13; Infra refaz o container; Design registra a DS-05 depois, sem bloquear.
- **Entrega (mesmo dia):**
  - A FE-13 foi conferida pelo Owner: build verde e 83/83 testes. O Front-End mediu sem overflow em 360 e 1280 px.
  - A Infra refez o container. As rotas responderam 200 e as strings de FAILED estão no JS servido.
  - A DS-05 registrou FAILED nas três specs, com os três detalhes da FE-12.
  - Sem commit.
  - O Design apontou dois desvios pequenos, à espera de decisão:
    - `.results-summary` sai em tamanho base, mas a spec antiga pedia `--text-sm`;
    - nos erros de carregamento da run, "Tentar novamente" fica fora do aviso, contra a regra da DS-04. Isso já era assim antes da FE-13.
- **Correção (2026-12-02):** o usuário aprovou corrigir os dois desvios.
  - `.results-summary` passou a `--text-sm`.
  - Nos erros de carregamento da RunPage, "Tentar novamente" (secundário) agora fica dentro do aviso, e "Ir para suites" fica no rodapé do cartão.
  - Build verde, 83/83 testes. Sem commit.
  - O Front-End achou o mesmo desvio em `SuiteDetailsPage` (erro ao carregar a suite) e em `NewRunPage` (erro ao carregar a suite da URL).
  - O usuário aprovou corrigir também essas duas telas ("Sim, corrigir ambas"). Foi feito com o mesmo padrão: build verde, 83/83 testes.
  - A Infra refez o container. As rotas responderam 200, e o CSS servido tem `.results-summary` em `--text-sm`.
  - Sem commit. Nenhum teste verifica a posição do botão dentro do aviso.
- **Pendência:** o `backend-api.md` ainda não descreve `Diff.before`/`Diff.after` (`ComparedResponse`), que o openapi expõe desde `c25ad85`. Isso afeta a pendência 6 e fica para decisão futura.
- **Referências:** [backend-api.md](../backend/backend-api.md)
- **Referências:** [flyer-visual-spec.md](../design/flyer-visual-spec.md), [frontend-tasks.md](../frontend/frontend-tasks.md)

## 2026-12-02 — Excluir suite (FE-14) e pilha de PRs

- **Tipo:** decisão
- **Acontecimento:**
  - A sessão do backend repassou o pedido do usuário: "vamos criar alguns stacks de PR, a proxima será a parte de deletar uma suite completa, aqui e no front-end."
  - O Owner conferiu o `DELETE /suites/{id}` (204/404/409) no `shadow_api` (branch `feat/delete-suite`, b05f900, PR #4, sem merge) e atualizou o [backend-api.md](../backend/backend-api.md).
  - O plano do Front-End apontou que as specs vigentes proíbem a exclusão de suite.
- **Decisão/impacto:** o usuário aprovou:
  - **Botão:** só no detalhe da suite, num cartão próprio depois dos steps, com o verbo "Excluir". O `.btn-danger` fica só no confirmar do diálogo.
  - **Confirmação:** só confirmar, sem digitar o nome. O diálogo mostra o nome e o número de steps e avisa que runs, inclusive as aguardando continuação, e resultados também são excluídos, sem desfazer.
  - **404:** é tratado como já excluída e volta para /suites com aviso informativo.
  - **409:** mensagem própria no diálogo, que continua aberto.
  - **Sucesso:** aviso `role="status"` em /suites.
  - **RunPage:** sem mudança.
  - **Spec:** as decisões valem como spec; a DS-06 registra depois.
  - **PRs:** 2 branches. A branch 1 leva todo o trabalho atual (DS-03/FE-11/INF-02, DS-04/FE-12, FE-13/DS-05 e os ajustes de erro). A branch 2, empilhada, leva a FE-14.
  - **Commits:** só depois da validação do usuário.
  - **Snapshot:** o Owner salvou o estado da branch 1, antes da FE-14, no scratchpad da sessão (`branch1-snapshot`: tar dos arquivos, status e base `1b17cf5`), para separar as branches na hora do commit.
- **Responsável/próxima ação:** Front-End executa a FE-14; depois, DS-06 e rebuild pela Infra.
- **Entrega (mesmo dia):**
  - **FE-14:** conferida pelo Owner, com build verde e 92/92 testes. O Front-End validou num mock local em 360 e 1280 px, sem overflow, com o foco do diálogo correto e o console limpo.
  - **Container:** a Infra refez o container. As rotas responderam 200 e "Excluir suite" está no JS servido.
  - **DS-06:** retirou das três specs as proibições de excluir suite e registrou o fluxo.
  - Sem commit.
- **Limitações aceitas:** depois de um erro no diálogo, o foco cai no `body`, como já acontece no "Remover step". O aviso de sucesso fica até o usuário sair da página.
- **Pendência:** a tabela de §4.3 do `flyer-visual-spec.md` foi quebrada pelo parágrafo da DS-05. É uma correção pequena, a cargo do Design.
- **Referências:** [backend-api.md](../backend/backend-api.md)

## 2026-12-02 — Resultados lado a lado (DS-07/FE-15)

- **Tipo:** decisão
- **Acontecimento:**
  - A sessão do backend repassou o pedido do usuário: "quero que exiba os dois payloads lado a lado e vamos mostrar os campos diferentes / então precisamos comparar: headers: same ou diff / statusCode: same ou diff / body / e aí as diferenças".
  - O Owner conferiu o contrato no `shadow_api` (PR #6, branch `feat/compare-status-headers`, f9a657b, sem merge) com runs reais. Ele traz `comparison`, `header_changes` e `before`/`after` completos, e confirma `before` = A e `after` = B (encerra a pendência 6).
  - O Owner atualizou o `backend-api.md`, o CLAUDE.md, o status.md e o team-brief.md.
- **Decisão/impacto:** o usuário aprovou as recomendações do Design e do Front-End:
  - **Card:** identificado por "Posição N · MÉTODO /path", com três indicadores em português (igual/diferente/sem dados) e glifo, e a tarja "Status e body iguais"/"Status ou body diferente".
  - **Respostas:** colunas Base A | Base B (BEFORE | AFTER no SINGLE) com status, latência/bytes, headers e body, com destaque do que difere. Ficam recolhidas nos cards sem diferença, o que revoga a D-12 "tudo aberto" nesse caso.
  - **Topo:** índice no topo, `summary` em inglês só como fallback, hash oculto e headers sensíveis exibidos como vieram (exceção registrada). Notas sobre headers ignorados e truncamento.
  - **Layout e bodies:** empilha abaixo de 60rem; body acima de 200 KB fica sem destaque.
  - **Compatibilidade:** o front tolera o backend sem o PR #6.
  - **Branches:** é a 3ª branch da pilha. Antes da FE-15, o Owner salvou o estado com a FE-14 no scratchpad (`branch2-snapshot`).
- **Responsável/próxima ação:** Design (DS-07) e Front-End (FE-15) executam em paralelo; depois a Infra refaz o container. Sem commit.
- **Entrega (mesmo dia):**
  - **FE-15:** conferida pelo Owner, com build verde e 119/119 testes.
    - O Front-End validou num mock local, sem overflow em 360 e 1280 px.
    - 1,2 MiB de diffs renderizam em cerca de 0,6 s no servidor de desenvolvimento, e o foco do índice e o recolher funcionam.
  - **DS-07:** concluída. A tabela §4.3 foi corrigida e entraram as linhas DS-06 e DS-07.
  - **Ordem dos cards:** a spec dizia para não reordenar. O Owner manteve o reordenamento estável por `position`, com os itens sem step no fim, por causa da compatibilidade com o backend do `main` aprovada pelo usuário. O Design alinhou a spec.
  - **Container:** a Infra refez o container. As rotas responderam 200 e as strings novas estão no bundle.
  - Sem commit.
- **Limitações aceitas:**
  - Sem `comparison`, o indicador Status fica "sem dados".
  - O foco do índice cai cerca de 129 px abaixo do topo.
  - Inteiros acima de 2^53 perdem precisão na exibição.
  - Não houve axe nem leitor de tela.
- **Referências:** [backend-api.md](../backend/backend-api.md)

### 2026-12-04 — Ajuste do indicador de status, teste completo, commit e merge

- **Tipo:** marco
- **Acontecimento:**
  - O Front-End juntou palavra e código num só elemento no `CompareFlags` (`DiffCard.tsx`). O indicador agora mostra "igual (200)" em vez de "igual ( 200 )". Build verde e 119/119 testes.
  - A Infra refez o container; smoke 200.
  - Os containers do `shadow_api` estavam parados e foram religados com `docker start`. A run de exemplo `9a1b8629…` não existe mais no banco (o backend foi recriado em 2026-12-03).
  - Teste completo no navegador contra a API real:
    - DUAL `6dc59e2e…`: body diferente e "igual (200)";
    - DUAL `e1f28873…`: "diferente (200 → 500)";
    - SINGLE `e59ce6e6…`: BEFORE, continuar, AFTER e respostas recolhidas;
    - criação de suite e step;
    - exclusão da suite de teste, com aviso de sucesso na lista.
- **Decisão/impacto:** o usuário pediu commit e merge depois de testar tudo. As entregas entram em três branches empilhadas, depois juntadas em `main` localmente:
  - `feat/flyer-layout-failed`: DS-03, FE-11, INF-02, DS-04, FE-12, FE-13, DS-05 e correções;
  - `feat/delete-suite`: FE-14 e DS-06;
  - `feat/compare-status-headers`: FE-15, DS-07 e este ajuste.
- **Responsável/próxima ação:** o usuário decide o push. Os PRs #4 e #6 do backend continuam sem merge.
- **Referências:** [status.md](./status.md)

### 2026-12-04 — Repositório tornado público

- **Tipo:** decisão
- **Acontecimento:** a pedido do usuário, `MatheusLigieri/shadow_api_fe` passou de privado para público. Antes, o Owner conferiu o histórico: nenhum segredo encontrado; o único `.env` versionado é o `.env.example`, com `VITE_API_BASE_URL=http://localhost:8080`.
- **Decisão/impacto:** código, `context/` e histórico ficam visíveis a qualquer pessoa, inclusive o nome e o e-mail de autor dos commits. O build ainda depende do `flyer-stylesheet`, que continua privado.
- **Referências:** [status.md](./status.md)

## Modelo para novas entradas

### AAAA-MM-DD — Título curto

- **Tipo:** decisão, mudança de escopo, marco, bloqueio ou coordenação
- **Acontecimento:** o que ocorreu, em termos verificáveis.
- **Decisão/impacto:** decisão tomada e o que muda no produto ou plano; indicar “sem decisão” se for apenas informativo.
- **Responsável/próxima ação:** pessoa ou time responsável e próximo passo, se aplicável.
- **Referências:** links relativos para documentos, tarefas ou entregáveis relacionados.
