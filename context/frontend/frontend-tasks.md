# Shadow API — tarefas de frontend do MVP

Backlog inicial de frontend alinhado à [especificação de telas](../design/frontend-screen-spec.md) e ao [contrato do backend](../backend/backend-api.md). A implementação deve usar somente dados e operações disponíveis nesse contrato; lacunas conhecidas ficam fora do MVP funcional.

As diretrizes de execução e comunicação do agente Front-End estão em [frontend-agent-technical-guidelines.md](./frontend-agent-technical-guidelines.md).

## Decisões de tecnologia

| Área | Decisão |
|---|---|
| Aplicação | React + TypeScript + Vite, como SPA |
| Rotas | React Router |
| Estilos | `flyer-react` (dependência local `file:../flyer-stylesheet/react`, instalada como cópia via `.npmrc` `install-links=true`), CSS do app em `src/styles.css` e componentes próprios; Tailwind removido na FE-11 |
| Requisições e estado remoto | `fetch` nativo com hooks próprios; sem TanStack Query ou Axios |
| Testes | Vitest + Testing Library + jsdom (FE-09); `npm.cmd run test`; `fetch` sempre substituído, sem rede. E2E (Playwright) adiado |
| Base da API | Configurável no cliente, com `http://localhost:8080` como valor local documentado |

Não adicionar autenticação simulada, histórico de runs, operações de suite não suportadas ou visualizações de snapshots que a API não fornece.

## Backlog

**Status geral (2026-11-16):** FE-01 a FE-09 concluídas e aceitas. FE-10 absorvida pela FE-11. FE-11 executada, aguardando aceite do usuário; ver [status.md](../owner/status.md) para pendências.
### FE-01 — Inicializar a aplicação e a navegação

**Prioridade:** P0  
**Depende de:** nenhuma

- Criar a aplicação React + TypeScript + Vite e configurar Tailwind CSS.
- Configurar React Router para `/suites`, `/suites/:suiteId`, `/runs/new` e `/runs/:runId`.
- Direcionar a entrada (`/`) para `/suites` e criar fallback para rotas de cliente desconhecidas.
- Centralizar a URL base da API em configuração, usando `http://localhost:8080` localmente.
- Criar estrutura visual comum e componentes próprios reutilizáveis para botões, campos, mensagens e estados de carregamento.

**Aceite:** a aplicação inicia localmente, as rotas reconhecidas renderizam suas telas e uma rota de cliente inexistente oferece retorno para suites.

### FE-02 — Criar camada de integração com a API

**Prioridade:** P0  
**Depende de:** FE-01

- Definir tipos TypeScript para Suite, Step, Run, Diff e payloads conforme o contrato.
- Implementar chamadas para listar/criar/consultar suites, listar/criar/atualizar/remover steps, iniciar runs DUAL/SINGLE, consultar runs, continuar SINGLE e listar diffs.
- Concentrar tratamento de respostas HTTP, erros de rede e mensagens de erro JSON ou não JSON.
- Normalizar listas `null` como `[]`; não tentar interpretar body em respostas `204 No Content`.
- Enviar `Content-Type: application/json` em `POST` e `PUT` com body.
- Preservar erros explícitos e estado recuperável na tela; não converter falhas em respostas de sucesso.

**Aceite:** todas as operações documentadas estão acessíveis pela camada de serviço, respeitam seus payloads e métodos, e toleram os formatos de resposta/erro descritos no contrato.

### FE-03 — Listar e criar suites

**Prioridade:** P0  
**Depende de:** FE-02

- Carregar `GET /suites` com estados de loading, erro recuperável e lista vazia.
- Exibir suites e permitir abrir seus detalhes.
- Criar suite com nome obrigatório no cliente; após sucesso, navegar usando o ID retornado.
- Não exibir ações de busca, paginação, renomeação ou exclusão.

**Aceite:** é possível listar e criar suites; respostas vazias/nulas, erros e submissões inválidas são comunicados sem perder o contexto.

### FE-04 — Consultar e editar suite e steps

**Prioridade:** P0  
**Depende de:** FE-02

- Carregar suite e steps; ordenar steps por `position`.
- Tratar suite inexistente como estado contextual de “não encontrada”, com retorno para suites.
- Permitir adicionar, editar, remover (com confirmação) e reordenar steps.
- Editar todos os campos de StepInput; limitar o método aos valores aceitos pelo backend.
- Validar sintaxe JSON de `headers_json` antes de salvar e enviar uma string contendo JSON.
- Preservar `extractors_json` existente em atualizações; novos steps iniciam com `null`. Não apresentar extractors como executáveis.
- Salvar atualizações como `PUT` completo, inclusive ao alterar `position`.

**Aceite:** o usuário consegue manter a lista de steps e seus campos; erros de validação/API não descartam o formulário; exclusão respeita `204 No Content`.

### FE-05 — Configurar e iniciar runs

**Prioridade:** P0  
**Depende de:** FE-02, FE-03, FE-04

- Permitir chegar à configuração a partir de uma suite e selecionar suite caso `suiteId` não tenha sido informado.
- Oferecer modos DUAL e SINGLE com campos de base correspondentes e resumo da suite/quantidade de steps.
- Exigir suite e bases não vazias; não impor validações de URL além do contrato.
- Desabilitar a ação durante o envio e prevenir submissões duplicadas.
- Enviar payload próprio para o modo selecionado e navegar para a run retornada.
- Mostrar loading durante o `POST`; não presumir polling para execução DUAL.

**Aceite:** uma execução válida inicia no endpoint correto e abre a run retornada; falhas permanecem recuperáveis na configuração.

### FE-06 — Exibir estado da run e conduzir SINGLE

**Prioridade:** P0  
**Depende de:** FE-02, FE-05

- Consultar `GET /runs/{id}` ao abrir `/runs/:runId`; mostrar estado de run inexistente sem confundir com rota de cliente inválida.
- Apresentar modo, estado, suite, bases disponíveis e data de criação retornados pela API.
- Para `WAITING_USER`, explicar que a intervenção ocorre fora do produto e disponibilizar continuação explícita.
- Chamar `POST /runs/{id}/continue` sem body; não continuar automaticamente.
- Durante falha na continuação, preservar o estado `WAITING_USER` e permitir nova tentativa.
- Exibir `RUNNING` sem inventar frequência ou limite de polling.

**Aceite:** abrir uma run conhecida restaura seu estado; o fluxo SINGLE exige ação explícita do usuário e falhas não o forçam a iniciar outra run.

### FE-07 — Apresentar resultados e diffs

**Prioridade:** P0  
**Depende de:** FE-02, FE-06

- Carregar diffs após run concluída e carregar os steps da suite para relacionar `step_id` a método/path.
- Mostrar estado vazio para diffs vazios/nulos e fallback de identificador quando um step não corresponder.
- Apresentar `passed` como igualdade/diferença de body, além de `summary`.
- Interpretar `diff_json` com tratamento de parse; se inválido, exibir summary e conteúdo bruto escapado com rótulo claro.
- Exibir deltas assinados com semântica B − A em DUAL e AFTER − BEFORE em SINGLE.
- Não exibir status HTTP, bodies brutos por lado, hash ou métricas absolutas indisponíveis no contrato.

**Aceite:** resultados representam somente os dados expostos pela API e não confundem igualdade de body com sucesso de negócio ou equivalência completa.

### FE-08 — Polir estados, acessibilidade e responsividade

**Prioridade:** P1  
**Depende de:** FE-03, FE-04, FE-05, FE-06, FE-07

- Revisar loading, vazio, erro e sucesso em todas as telas; fornecer ações de recuperação adequadas.
- Garantir navegação por teclado, foco visível, rótulos associados e mensagens compreensíveis.
- Adaptar listas, formulários e diffs para telas menores.
- Formatar `created_at` para exibição local sem alterar o valor enviado à API.
- Não incluir URL interna, stack trace ou payload bruto em mensagens de erro ao usuário.

**Aceite:** fluxos principais são utilizáveis em viewport móvel e desktop, com controles acessíveis e estados de erro/espera claros.

### FE-09 — Testes automatizados, etapa 1

**Status:** concluída e aceita em 2026-10-16.

- Vitest + Testing Library + jsdom (`jsdom ^29` por causa do Node local 22.14); 10 arquivos, 73 testes: models, camada de API, hooks, RunPage e RunForm.
- Fora da etapa: SuitesPage, SuiteDetailsPage, StepForm, ConfirmDialog, NewRunPage e E2E.

### FE-10 — Ajustes da revisão visual (DS-02)

**Status:** absorvida pela FE-11 (decisão do usuário, 2026-11-16).  
**Depende de:** DS-02 ([visual-review.md](../design/visual-review.md))

- Prontos (decididos): FE-P1 identidade da run (h1, badge, ID copiável), FE-P2 "Voltar para a suite", FE-P3 DUAL em WAITING_USER, FE-P4 rótulos BEFORE/AFTER e nota DUAL, FE-P5 botão destrutivo, FE-P8 rótulo acessível da posição.
- Aguardam decisão: FE-P6 eyebrow do 404, FE-P7 botão duplicado na lista vazia, FE-P9 carregamento dos rótulos dos cards, FE-P10 concordância do resumo.

**Aceite:** conforme spec atualizada em `context/design/`; testes da FE-09 atualizados e passando; build OK.

### FE-11 — Migração visual para o flyer-react

**Status:** executada em 2026-11-16; aguarda aceite do usuário.  
**Depende de:** DS-03 ([flyer-visual-spec.md](../design/flyer-visual-spec.md)); o build Docker depende da INF-02.

- Dependência `flyer-react` local (`file:../flyer-stylesheet/react`), instalada como cópia (`.npmrc` com `install-links=true`); o `dist` do pacote precisa ser gerado antes do install. `resolve.dedupe` de `react`/`react-dom` no `vite.config.ts` como proteção.
- Archivo pelo Google Fonts no `index.html` e `class="flyer-frame"` no body. Overrides de tokens e CSS do app em `src/styles.css`, carregado depois de `flyer-react/style.css`.
- Navegação: topbar montada no app com as classes do flyer e `Link`/`NavLink`; botões de rota são `Link` com classes `btn`. `Topbar`, `TopbarLink`, `Button href` e `Dialog` do flyer-react não são usados.
- Campos, `ConfirmDialog`, skeleton e botão destrutivo (`.btn-danger`) próprios, com as classes do flyer. `Loading.tsx` removido.
- Itens FE-P1 a FE-P10 da FE-10 implementados conforme a DS-03.
- Testes: polyfill de `showModal`/`close` em `src/test/setup.ts` e testes do `ConfirmDialog`; 11 arquivos, 76 testes.
- Tailwind (`tailwindcss`, `@tailwindcss/vite`) removido.

**Aceite:** telas conforme a DS-03 em 360 e 1280 px; navegação SPA sem recarga; build e testes verdes.

### FE-12 — Layout compacto pré-migração com a identidade flyer

**Status:** executada em 2026-11-16; aguarda aceite do usuário.  
**Depende de:** FE-11; spec atualizada pelo Design (DS-04).

- Volta à estrutura das telas do commit `1b17cf5`: header com o quadrado "S", "Shadow API" e "Comparação de respostas" à esquerda e "Suites" à direita (não fixo); contêiner de 72rem; `PageHeader` com h1 e descrição, sem eyebrow, com `meta` opcional; conteúdo em cartões `.surface` com caixas de item; skeleton em caixas. Moldura, SkipLink e footer mantidos.
- Saem `Hero`, `Marquee`, `Stats`, `PageSection` e o espaçamento de seção 56/48/32 px.
- Suites: "Nova suite" no cabeçalho da seção "Suas suites"; o estado vazio fica só com texto. Steps: "Executar suite" e "Adicionar step" no cabeçalho da seção. Modo em dois cartões. Run: tarja e ID com "Copiar ID" abaixo do h1; metadados em caixas de duas colunas (até 40rem, Modo/Estado e Base A/Base B lado a lado); resultados dentro do cartão da run, com resumo em uma linha; "Voltar para a suite" e "Ir para suites" no rodapé do cartão.
- Comportamento, textos e decisões da DS-02/FE-10 mantidos. Tailwind continua removido; nenhuma dependência nova.

**Aceite:** telas no layout compacto em 360 e 1280 px, sem overflow horizontal; build e testes verdes.

## Fora do MVP / decisões futuras

- Login/autenticação funcionais e proteção de rotas: dependem de contrato e decisão de produto.
- Histórico pesquisável: a API não possui listagem de runs; a run pode ser acessada pelo ID retornado ou por URL conhecida.
- Snapshots, status HTTP por lado, bodies completos e valores absolutos de latência/bytes: dependem de endpoints/dados adicionais.
- Semântica de intervenção externa em SINGLE além da instrução e continuação explícita.
- Interface operacional para extractors: o runner ainda não os executa.
