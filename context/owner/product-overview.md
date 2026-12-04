# Shadow API — visão inicial do produto

Documento de contexto para alinhar PO, PM, design, engenharia e stakeholders sobre a proposta do produto e a intenção das telas. Para detalhes implementáveis por um agente de frontend, consulte também [frontend-screen-spec.md](../design/frontend-screen-spec.md).

O contrato detalhado está em [backend-api.md](../backend/backend-api.md).

Para coordenação do frontend, consulte o [backlog de tarefas](../frontend/frontend-tasks.md), o [resumo para o time](./team-brief.md) e o [registro de acontecimentos](./project-log.md).

Referência visual inicial criada por Design: [Shadow API — Visão do Produto no Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0). Use como referência visual e de discussão; requisitos funcionais e contrato técnico continuam sendo definidos nos documentos deste diretório.

## 1. Resumo

Shadow API ajuda equipes a comparar respostas de APIs em dois cenários:

- **DUAL:** executa a mesma suite contra duas bases (A e B) e compara os snapshots de cada step.
- **SINGLE:** registra snapshots BEFORE contra uma base, aguarda uma intervenção externa e, quando solicitado, registra AFTER e calcula as diferenças.

O valor principal é tornar mudanças de comportamento visíveis por chamada, com diffs de body e métricas de execução. O produto não deve sugerir que uma diferença é necessariamente um defeito: o resultado é evidência para investigação e decisão da equipe.

## 2. Público e necessidade

- **PO/PM:** acompanhar o objetivo, o escopo do MVP e as decisões pendentes.
- **Engenharia/QA:** criar cenários repetíveis e inspecionar diferenças por chamada.
- **Stakeholders:** entender o que será comparado, quais conclusões são suportadas e quais limites existem.

## 3. Modelo mental

1. Uma **suite** agrupa chamadas relacionadas.
2. Cada **step** define posição, método HTTP, path, headers, body e, futuramente, configurações de extração.
3. Uma **run** executa uma suite em modo DUAL ou SINGLE.
4. O backend persiste snapshots com status HTTP, body, latência e bytes.
5. A tela de **resultado** organiza os diffs por step e apresenta os campos que as rotas atuais expõem.

## 4. Proposta de telas

### 4.1 Entrada e autenticação — conceito visual

Pode ser representada no protótipo como tela de login (`/login`), mas deve ser marcada como **fora do MVP funcional e do contrato atual**. O backend documentado não expõe login, usuários, sessões, recuperação de senha ou permissões. O fluxo funcional inicial começa pela lista de suites.

### 4.2 Página 404

Uma tela de fallback do frontend deve orientar para retornar a suites quando a URL cliente não existir. Não há endpoint de backend `/404`; respostas 404 de suite/run inexistente são estados de recurso não encontrado e devem preservar o contexto da ação.

### 4.3 Suites

**Objetivo:** encontrar, criar e abrir suites.

**Conteúdo sugerido:** nome da suite, ação “Nova suite”, estado vazio orientando a criação do primeiro cenário e navegação para detalhes.

**Dados disponíveis:** `GET /suites`, `POST /suites`, `GET /suites/{id}`.

O backend não fornece busca, paginação, edição ou remoção de suites no contrato atual; não representar essas ações como funcionais no MVP sem decisão adicional.

### 4.4 Editor da suite e dos steps

**Objetivo:** configurar chamadas em ordem e deixar o payload de cada uma revisável.

**Conteúdo sugerido:** nome da suite, lista ordenada de steps, método e path em destaque, editor de headers/body e ações para adicionar, editar, remover e reordenar.

**Dados disponíveis:** listar/criar steps por suite, atualizar um step completo e excluir step. O runner executa em ordem crescente de `position`.

**Limites que afetam a UX:**

- `headers_json` e `extractors_json` são strings contendo JSON; headers devem ser editados com validação/formatação adequada.
- O campo de extração existe e é persistido, mas o runner ainda não executa extrações entre steps.
- O backend não documenta operações para alterar o nome de uma suite.

### 4.5 Configuração e execução DUAL

**Objetivo:** comparar a mesma suite contra duas bases.

**Conteúdo sugerido:** seletor de suite, campos para base A e base B, resumo de steps e ação explícita para iniciar comparação.

**Resultado esperado:** a API retorna a run em `COMPLETED` após a execução síncrona. `RUNNING` existe como estado intermediário persistido e não deve ser tratado como fluxo assíncrono garantido pelo contrato.

### 4.6 Configuração e execução SINGLE

**Objetivo:** comparar um cenário antes e depois de uma etapa externa.

**Fluxo:** selecionar suite e base → iniciar e capturar BEFORE → exibir estado `WAITING_USER` com instrução para realizar a intervenção fora do produto → continuar a run → exibir AFTER e diffs.

**Dados disponíveis:** início em `POST /runs/single/start`, consulta em `GET /runs/{id}` e continuação em `POST /runs/{id}/continue`.

O produto deve explicar claramente a pausa; o contrato não define qual intervenção externa ocorreu nem como verificá-la.

### 4.7 Resultado e comparação

**Objetivo:** localizar rapidamente mudanças por step e oferecer contexto para interpretá-las.

**Conteúdo sugerido:** modo, suite, bases, horário e estado da run; tabela/lista por step; indicação de `passed`; `summary`, `diff_json` e deltas de latência/bytes.

**Semântica e disponibilidade (atualizado em 2026-12-02, PR #6 do backend):** `passed` compara status e body; diferença só de headers aparece, mas não reprova. `GET /runs/{id}/diffs` expõe as duas respostas completas (status, headers, body, latência e bytes), a comparação por parte (`comparison`) e as mudanças de headers; em DUAL, `before` = A e `after` = B. A tela de resultados mostra as duas respostas lado a lado (DS-07/FE-15). Deltas são B − A em DUAL e AFTER − BEFORE em SINGLE; valores negativos são válidos.

`diff_json` é uma string contendo JSON serializado. Para corpos não JSON, a comparação é textual. O hash SHA256 é armazenado, mas não há fluxo separado de diff binário.

### 4.8 Histórico de runs — decisão futura

O contrato atual permite consultar uma run conhecida por ID e seus diffs, mas não lista runs. Portanto, histórico pesquisável não faz parte do fluxo suportado por esta API. A navegação e persistência de IDs precisam ser definidas antes de desenhar essa área como funcional.

## 5. Princípios para o primeiro design

- Priorizar clareza de cenário: suite, base(s), modo e etapa atual sempre visíveis.
- Separar diferenças de status, headers e body dos deltas de latência/bytes; mostrar as respostas de cada lado só com o contrato que as expõe (PR #6 do backend).
- Mostrar estados vazios, erros e espera do fluxo SINGLE com instruções acionáveis.
- Tratar os resultados como comparação observável, sem declarar equivalência total ou sucesso de negócio.
- Sinalizar funcionalidades apenas persistidas ou ainda não implementadas como futuras, não como controles operacionais do MVP.

## 6. Estados e erros a contemplar

- Listas vazias de suites, steps e diffs; algumas respostas podem ser `null` e o cliente deve tratá-las como lista vazia.
- Validação de entrada (`400`), recurso inexistente (`404`), indisponibilidade (`503` em readiness), erro interno (`500`) e body não JSON (`415`).
- Nem todos os erros têm o mesmo envelope JSON; a interface não deve depender de um único formato de erro.
- Runs em `WAITING_USER` e `COMPLETED`; `RUNNING` é intermediário.

## 7. Fora de escopo/limitações conhecidas do contrato

- Autenticação, usuários, permissões e gestão de ambientes.
- Integração funcional de login e recuperação de senha.
- Histórico/listagem de runs.
- Extração de valores entre steps.
- Comparação de headers dentro de `passed` (headers diferentes aparecem, mas não reprovam).
- Diff binário dedicado e semântica completa de JSONPath/wildcards para paths ignorados.

## 8. Decisões para validação com produto

1. O que representa a intervenção externa no fluxo SINGLE e como orientá-la?
2. Como o usuário reencontra runs se a API não oferece listagem?
3. Quais campos de comparação devem ser priorizados no resultado: body, status, latência ou bytes?
4. A tela de login é apenas um conceito visual futuro até existir contrato de autenticação?
5. Como suites e steps devem ser organizados quando o volume crescer?

## 9. Referência

Os métodos, rotas, payloads, estados e limitações registrados neste documento derivam de [backend-api.md](../backend/backend-api.md). Quando houver diferença entre este resumo e o contrato, prevalece o contrato do backend até confirmação de mudança.
