# Shadow API — especificação funcional e técnica de telas

Documento de partida para implementação do frontend a partir do contrato existente. Requisitos de produto e rotas do backend são separados: os caminhos de tela abaixo são propostas para o cliente e não são endpoints.

Fonte da verdade para payloads e comportamento do serviço: [backend-api.md](../backend/backend-api.md). Se um requisito visual pedir dado que as rotas não retornam, não inventar resposta nem derivar status; registrar a lacuna e tratar como decisão de produto/backend.

Stack escolhida e backlog do MVP: [frontend-tasks.md](../frontend/frontend-tasks.md).

Referência visual inicial de Design: [Shadow API — Visão do Produto no Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0). Em caso de divergência, esta especificação e o contrato do backend definem o comportamento; esclarecer com o owner qualquer decisão ainda não documentada. Divergência puramente visual do Figma (cor, layout, espaçamento) sem conflito com o contrato é registrada como proposta em [visual-review.md](./visual-review.md) e só é aplicada após decisão do usuário.

Identidade visual: a SPA usa a identidade e os componentes do flyer (DS-03) sobre o layout de trabalho pré-migração (DS-04, decisões do usuário de 2026-11-16): cabeçalho compacto do app, conteúdo em 72rem, cabeçalho de página com título e descrição, e cartões de seção com itens em caixa. Não há hero, faixa animada, lasers nem eyebrow. Componentes, tokens sobrescritos, medidas, tarjas, avisos e o checklist de acessibilidade estão em [flyer-visual-spec.md](./flyer-visual-spec.md). Aquele documento define a aparência; este define conteúdo e comportamento.

## 1. Navegação inicial proposta

| Caminho do frontend | Tela | Acesso / saída |
|---|---|---|
| `/suites` | Lista de suites | Entrada do MVP; criar ou abrir suite |
| `/suites/:suiteId` | Detalhe e editor de suite/steps | Abrir suite, editar steps, iniciar run |
| `/runs/new?suiteId=:suiteId` | Configuração da execução | Escolher DUAL/SINGLE e informar base(s) |
| `/runs/:runId` | Estado e resultado da execução | Consultar run conhecida, continuar SINGLE, ver diffs |
| `*` | Página 404 do frontend | Rota cliente não reconhecida; voltar para `/suites` |

São propostas de rotas cliente, não parte do contrato do backend. `/login` **não é rota da SPA**: o login existe apenas como conceito no Figma, fora do MVP (decisão do usuário, DS-02, 2026-10-16); acessar `/login` cai no fallback 404. Não existe endpoint de listagem de runs. Não presumir que `/runs` possa ser preenchida por dados do serviço.

## 2. Contratos de dados do frontend

IDs são strings UUID. Arrays de suites, steps e diffs podem vir como `null`; normalizar para `[]`.

```ts
type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';
type RunMode = 'DUAL' | 'SINGLE';
type RunStatus = 'RUNNING' | 'WAITING_USER' | 'COMPLETED' | 'FAILED';

interface Suite {
  id: string;
  name: string;
}

interface Step {
  id: string;
  suite_id: string;
  position: number;
  method: HttpMethod;
  path: string;
  headers_json: string;
  body_text: string;
  extractors_json: string | null;
}

interface Run {
  id: string;
  suite_id: string;
  mode: RunMode;
  status: RunStatus;
  base_a?: string;
  base_b?: string;
  base_single?: string;
  created_at: string;
  error?: string; // só em FAILED: motivo técnico cru, pode conter URL do step
}

type Comparison = 'same' | 'diff' | 'unknown';

interface Diff {
  id: string;
  run_id: string;
  step_id: string;          // não traz position/method/path: cruzar com os steps
  passed: boolean;          // DS-07: true só quando status E body são iguais; headers não reprovam
  comparison?: {            // ausente no backend antigo (sem feat/compare-status-headers)
    status: Comparison;     // unknown: dado não registrado
    headers: Comparison;    // unknown: runs antigas sem headers salvos
    body: 'same' | 'diff';
  };
  header_changes?: HeaderChange[] | null; // ordenado por nome; null => []
  diff_json: string;        // JSON [{path, before, after}] ordenado por path; "" ou "[]" => sem mudanças de body
  summary: string;          // texto em inglês do backend; só fallback na UI (DS-07)
  delta_latency_ms: number;
  delta_bytes: number;
  before?: ComparedResponse | null; // DUAL: lado A; SINGLE: BEFORE
  after?: ComparedResponse | null;  // DUAL: lado B; SINGLE: AFTER
}

interface HeaderChange {
  name: string;
  before: string | null;    // null = header ausente nesse lado
  after: string | null;
}

interface ComparedResponse {
  variant: string;          // "A"/"B" ou "BEFORE"/"AFTER"; a UI rotula pelo mode da run
  status_code: number;
  latency_ms: number;
  bytes: number;
  body_hash: string;        // não exibido (DS-07)
  headers: Record<string, string> | null; // null em runs antigas; inclui headers ignorados na comparação
  body: unknown;            // JSON ou string (não JSON); até 1 MiB
}

interface ApiError {
  error: string;
  timestamp: string;
}
```

Os tipos acima refletem os exemplos do contrato; campos opcionais do Run podem ser omitidos ou nulos. O consumidor deve tolerar payloads incompletos e erros que não usam o envelope `ApiError`.

### 2.1 Serviço HTTP

Base URL local documentada: `http://localhost:8080`. Centralizar a base URL em configuração do cliente; não espalhar URLs de serviço nas telas.

| Operação de cliente | Request | Sucesso esperado | Uso |
|---|---|---|---|
| `listSuites()` | `GET /suites` | `200`, lista ou `null` | Tela de suites |
| `createSuite(name)` | `POST /suites`, JSON `{ name }` | `201 Suite` | Criar e navegar para suite retornada |
| `getSuite(id)` | `GET /suites/{id}` | `200 Suite`; `404` | Cabeçalho da tela de edição |
| `deleteSuite(id)` | `DELETE /suites/{id}`, sem body | `204 No Content`; `404` se não existe; `409` se alguma run da suite está `RUNNING` (nada é apagado) | Excluir suite no detalhe (DS-06); não tentar parsear body. Rota ainda só na branch `feat/delete-suite` do backend |
| `listSteps(suiteId)` | `GET /suites/{suiteId}/steps` | `200`, lista ou `null` | Editor e rótulos dos diffs |
| `createStep(suiteId, input)` | `POST /suites/{suiteId}/steps`, JSON StepInput | `201 Step` | Adicionar chamada |
| `updateStep(id, input)` | `PUT /steps/{id}`, JSON StepInput completo | `200 Step` | Salvar alterações e ordem |
| `deleteStep(id)` | `DELETE /steps/{id}` | `204 No Content` | Remover step; não tentar parsear body |
| `startDual(input)` | `POST /runs/dual`, JSON `{ suite_id, base_a, base_b }` | `201 Run` (`COMPLETED` ou `FAILED`) | Iniciar comparação |
| `startSingle(input)` | `POST /runs/single/start`, JSON `{ suite_id, base }` | `201 Run` (`WAITING_USER` ou `FAILED`) | Capturar BEFORE |
| `getRun(id)` | `GET /runs/{id}` | `200 Run`; `404` | Restaurar estado de uma run conhecida |
| `continueSingle(id)` | `POST /runs/{id}/continue`, sem body | `200 Run` (`COMPLETED` ou `FAILED`); `400` se a run não estiver em `WAITING_USER` (inclui `FAILED`) | Capturar AFTER |

**Run `FAILED` (DS-05):** quando um step falha (base inalcançável, timeout, cliente desconectado), a run é gravada como `FAILED` e devolvida com o **código de sucesso** da rota. `FAILED` é um estado válido e final, não um erro HTTP: a SPA navega/atualiza para a tela da run como em qualquer outro estado. Diffs parciais podem existir.
| `listDiffs(runId)` | `GET /runs/{id}/diffs` | `200`, lista ou `null` | Resultado da execução |

Todos os `POST`/`PUT` com body devem enviar `Content-Type: application/json`. Rotas sem body não precisam desse header.

### 2.2 Dados que ainda não são acessíveis por rotas documentadas

- Não há `GET /runs` ou endpoint de busca/histórico.
- `GET /runs/{id}` retorna configuração/estado da run, não snapshots.
- **DS-07 (contrato `feat/compare-status-headers`, f9a657b):** `GET /runs/{id}/diffs` devolve, por step e já na ordem de `position`, `comparison`, `header_changes` e as duas respostas comparadas (`before`/`after`, com status code, latência, bytes, headers e body). A UI passa a exibir status code, headers, body, latência e bytes de cada lado. Mapeamento confirmado: em DUAL, `before` = Base A e `after` = Base B; em SINGLE, `before` = BEFORE e `after` = AFTER.
- Continuam fora da UI: `body_hash` (não exibido por decisão) e qualquer snapshot que não venha no diff.
- **Backend antigo** (sem `comparison`, `header_changes` nem `before`/`after`): a UI degrada (seção 3.5), sem quebrar.
- O diff **não** traz posição, método nem path. Para resolvê-los, carregar steps da suite retornada pelo Run e associar `Diff.step_id` ao `Step.id`. Se não houver correspondência, exibir fallback com o identificador do step.
- `extractors_json` é persistido, mas não é executado pelo runner. Não apresentar extrações como funcionalidade operacional.

## 3. Definição por tela

### 3.1 Lista de suites — `/suites`

**Objetivo:** mostrar suites disponíveis e permitir iniciar uma suite nova.

**Carregamento:** `GET /suites`.

**Elementos:**

- Título da página “Suites” e ação principal “Nova suite”, que é única e fica no cabeçalho da seção “Suas suites”, ao lado do título da lista (DS-04). Enquanto o formulário de criação está aberto, o botão fica oculto.
- Lista de cards/linhas com nome e ação de abrir.
- Estado vazio só com texto: “Ainda não há suites. Use “Nova suite” para criar a primeira.”, sem um segundo botão “Nova suite” (DS-02 D1, decisão do usuário de 2026-11-16).
- Loading inicial e erro recuperável com ação de tentar novamente.
- Criar suite por formulário curto com `name`; após `201`, navegar para `/suites/:id` usando o ID retornado.

**Regras:**

- Tratar `null` como coleção vazia.
- Não adicionar controles de busca, paginação ou edição/renomeação de suite: não há suporte no contrato listado.
- A lista **não** tem ação de excluir; a exclusão fica só no detalhe da suite (§3.2, DS-06, decisão do usuário).
- Aviso de exclusão (DS-06): ao chegar de uma exclusão no detalhe, a lista mostra no topo do cartão “Suas suites”, antes dos itens, um aviso informativo com `role="status"`: “Suite “{nome}” excluída.” (após `204`) ou “A suite já tinha sido excluída.” (após `404`). O aviso vem no estado da navegação, que é limpo em seguida: recarregar a página não o mostra de novo. Ele fica visível até o usuário sair da página (limitação aceita: não some sozinho e não tem botão de fechar).
- Bloquear submissão de nome vazio no cliente e apresentar falha de API junto ao formulário.

### 3.2 Detalhe e editor — `/suites/:suiteId`

**Carregamento:** `GET /suites/{suiteId}` e `GET /suites/{suiteId}/steps`. Podem ser carregados em paralelo. Se a suite não existir (`404`), mostrar estado de não encontrada com retorno à lista.

**Lista de steps:**

- Ordenar por `position` crescente.
- Cada item mostra posição, método e path. A posição aparece como texto visível “Posição N”, nunca como etiqueta numerada (“01”), e o leitor de tela anuncia “Posição N” (DS-02/DS-03).
- Ação para adicionar step; seleção de item abre o formulário de edição.
- Remover requer confirmação e usa `DELETE /steps/{id}`; o `204` encerra a ação sem parsear JSON. No diálogo, o botão “Remover step” usa estilo destrutivo próprio: contorno vermelho (laser) de 2 px, texto claro, sem preenchimento vermelho, contraste AA e foco visível, distinto do botão primário (DS-02, revisto na DS-03; detalhes em [flyer-visual-spec.md](./flyer-visual-spec.md) §4.1). O diálogo não tem botão de fechar (X) e não fecha no clique fora; “Cancelar” recebe o foco inicial.
- Exibir estado vazio quando a lista vier vazia/nula.

**Excluir suite (DS-06, implementado na FE-14):**

- **Gatilho:** só no detalhe, num cartão próprio, o último da tela, depois do cartão de steps: h2 “Excluir suite”, a frase “Apaga a suite com os steps, as runs e os resultados. Não tem desfazer.” e o botão “Excluir suite” (secundário, não destrutivo; o estilo destrutivo fica só no diálogo). Aparece quando a suite carregou, mesmo que os steps estejam carregando ou com erro. Não aparece nos estados de suite carregando, não encontrada ou com erro.
- **Confirmação:** diálogo “Excluir suite?”. Corpo: o nome da suite em negrito (quebra se for longo) seguido de “({n} step)”/“({n} steps)” só se os steps carregaram; depois “Os steps, as runs (inclusive as aguardando continuação) e os resultados desta suite também serão excluídos. Esta ação não tem desfazer.”. Ações “Cancelar” e “Excluir suite” (destrutivo, igual a “Remover step”). Não pede para digitar o nome. Mesmas regras de foco e teclado do diálogo de remover step (sem X, não fecha no clique fora, foco inicial em “Cancelar”, Esc cancela, Enter não confirma implicitamente).
- **Pendente:** o botão mostra “Excluindo...” e os dois botões ficam desabilitados; Esc é ignorado.
- **`204`:** navega para `/suites` substituindo a entrada do histórico (voltar não reabre a suite apagada) e mostra “Suite “{nome}” excluída.” na lista (§3.1). O foco vai para o h1 “Suites”.
- **`404`:** a suite já não existia (por exemplo, apagada em outra aba). Tratado como exclusão concluída: navega para `/suites` (substituindo o histórico) com o aviso informativo “A suite já tinha sido excluída.”. É uma exceção à regra geral de não redirecionar em `404` de ação (§3.7).
- **`409`:** o diálogo continua aberto e mostra, com `role="alert"`: “Esta suite tem uma run em andamento. Aguarde a run terminar e tente de novo. Nada foi excluído.”. O texto do backend (em inglês) não é exibido. O usuário pode tentar de novo ou cancelar.
- **5xx, rede e outros erros:** o diálogo continua aberto com a mensagem segura genérica do cliente (sem URL, stack ou corpo bruto); a suite não sai da tela.
- **Runs da suite apagada:** passam a responder `404` em `GET /runs/{id}` e caem no estado “Run não encontrada” já existente (§3.4), sem texto novo.
- **Limitação aceita:** quando o pedido falha e o diálogo mostra o erro, o foco fica no `body` (o botão focado foi desabilitado durante o envio), e não num controle do diálogo. É o mesmo comportamento do diálogo de remover step.

**Formulário de StepInput completo:**

```json
{
  "position": 0,
  "method": "GET",
  "path": "/api/items",
  "headers_json": "{\"Accept\":\"application/json\"}",
  "body_text": "",
  "extractors_json": null
}
```

- `method`: seletor limitado a `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `HEAD`, `OPTIONS`.
- `path`: campo de texto para caminho do endpoint.
- `headers_json`: editor de texto JSON com validação sintática antes do envio. Enviar uma string contendo JSON, não objeto aninhado.
- `body_text`: editor de texto; não presumir que todo body seja JSON.
- `extractors_json`: iniciar como `null` no MVP; se vier de Step existente, preservar no PUT até que haja decisão para editar/expor este recurso. Não afirmar que os extractors são executados.
- `position`: inteiro usado para definir a ordem. O runner executa pela posição crescente. Não há endpoint dedicado de reorder; para mover/reordenar, salvar StepInput completo com a nova posição via `PUT /steps/{id}`.
- Atualizações usam `PUT` com todos os campos de StepInput, não atualização parcial.
- Tratar validação `400`, recurso ausente `404`, mídia inválida `415` e erros não JSON.

**Ação seguinte:** “Executar suite” abre `/runs/new?suiteId=:suiteId`. Fica no cabeçalho da seção “Steps”, antes de “Adicionar step” (DS-04).

### 3.3 Configuração de run — `/runs/new`

**Entrada:** `suiteId` pode vir da tela de suite. Se ausente, permitir selecionar suite carregada com `GET /suites`; não renderizar execução sem uma suite válida.

**Controles:**

- Seletor de modo DUAL ou SINGLE.
- DUAL: campos `base_a` e `base_b`.
- SINGLE: campo `base`.
- Resumo da suite e total de steps quando já carregados.
- Ação “Iniciar comparação”.

**Submissão:**

- DUAL envia `{ "suite_id": "...", "base_a": "...", "base_b": "..." }` para `POST /runs/dual`.
- SINGLE envia `{ "suite_id": "...", "base": "..." }` para `POST /runs/single/start`.
- Validar presença de suite e bases não vazias no cliente; validação final também pertence ao backend. Não inventar regras adicionais de formato de URL que não constam no contrato.
- Desabilitar ação enquanto a requisição está em curso, prevenir envio duplicado e mostrar erro recuperável.
- Após sucesso, navegar para `/runs/:runId` usando o ID retornado; iniciar carregamento do detalhe e diffs. Isso vale também quando a run volta `FAILED` (resposta `201`): a falha é mostrada na tela da run, não no formulário.

### 3.4 Estado da execução — `/runs/:runId`

**Carregamento:** `GET /runs/{id}`. `404` vira estado de run não encontrada. Usar `mode` e `status` para escolher o conteúdo da tela.

**Identidade e navegação (DS-02, decisão do usuário):**

- O título principal (h1) identifica a run pelo modo: “Run DUAL” ou “Run SINGLE”. O estado (“Em andamento”, “Aguardando intervenção”, “Concluída”, “Falhou”) aparece em um badge (tarja) logo abaixo do título e da descrição, com texto sempre visível (a cor não é o único indicador). Título, descrição, badge e ID ficam no cabeçalho da página; as ações de saída ficam no rodapé do cartão da run (DS-04). Nenhum elemento animado acompanha o estado, para não sugerir atualização automática.
- O ID da run fica visível em texto selecionável (fonte monoespaçada, quebra em qualquer ponto para não estourar a largura em 360 px) com um botão “Copiar ID” (rótulo acessível “Copiar ID da run”, alvo de no mínimo 44 px).
  - Ao copiar com sucesso: confirmação curta e anunciada (“ID copiado”), sem tirar o foco do botão.
  - Se a cópia falhar ou a área de transferência estiver indisponível: mensagem “Não foi possível copiar. Selecione o ID e copie manualmente.”; o ID continua visível e selecionável.
- Ação “Voltar para a suite”, apontando para `/suites/:suite_id` da run, sem GET extra. Mantém-se a ação “Ir para suites”. Não há atalho “Nova run desta suite” (não aprovado).
- Os resultados (seção 3.5) aparecem dentro do mesmo cartão da run, depois dos detalhes e avisos e antes das ações de saída (DS-04).
- Em 360 px, na run SINGLE em `WAITING_USER`, “Continuar e comparar AFTER” deve ficar perto de 960 px do topo (a FE-12 mediu cerca de 998 px, aceito pelo usuário). Para isso, os pares Modo/Estado e Base A/Base B dos metadados ficam lado a lado em todas as larguras ([flyer-visual-spec.md](./flyer-visual-spec.md) §5.4).
- Nos estados de carregamento, não encontrada e erro, o h1 continua genérico (“Run”, “Run não encontrada”, “Erro ao carregar run”), porque o modo ainda não é conhecido. O ID vindo da URL não é exibido nesses estados (opcional na spec; a implementação o omite, desvio aceito na DS-04).

**DUAL:**

- A chamada de início executa sincronamente e só retorna depois dos steps; mostrar feedback/loading durante o `POST`, não presumir polling contínuo.
- Após a resposta, apresentar estado retornado (esperado `COMPLETED`) e consultar `GET /runs/{id}/diffs`.
- `RUNNING` é estado intermediário persistido; se for encontrado ao reabrir uma run, exibir estado em andamento sem assumir intervalo ou limite de polling que não foram definidos pelo contrato.
- `WAITING_USER` em DUAL não está previsto no contrato. Se ocorrer, mostrar os metadados, o badge “Aguardando intervenção” e a mensagem neutra: “O serviço informou um estado não previsto para uma run DUAL. Não há ação disponível nesta tela.” Não oferecer “Continuar”, não carregar diffs e não sugerir erro do usuário. Manter “Voltar para a suite” e “Ir para suites”.

**SINGLE:**

- Quando `WAITING_USER`, mostrar instrução explícita: executar a intervenção fora do Shadow API e retornar para continuar. Não chamar continue automaticamente.
- A ação “Continuar e comparar AFTER” chama `POST /runs/{id}/continue` sem body; desabilitar enquanto aguarda resposta.
- Após `200`, atualizar o estado e carregar os diffs; o fluxo esperado termina em `COMPLETED`.
- Manter o estado WAITING_USER visível em falha recuperável da continuação, permitindo tentar de novo sem iniciar outra run.
- Se `/continue` responder `200` com a run em `FAILED`, mostrar a tela FAILED (abaixo); não é falha da continuação.

**FAILED (DUAL e SINGLE, DS-05):**

- Tarja e item Estado com “Falhou”. A tarja é ink, igual à de “Concluída”; o texto diferencia os dois estados.
- Aviso de erro (tom laser, `role="alert"`) com título “Execução falhou” e a frase “A execução foi interrompida por uma falha. Os resultados abaixo, se houver, são parciais.”.
- Se a run trouxer `error` como texto não vazio, o aviso acrescenta “Detalhe técnico informado pelo serviço:” e o texto cru num bloco monoespaçado que preserva quebras de linha e quebra palavras longas. Sem `error`, só a frase.
- **Exceção à regra de não expor URL (seção 3.7 e regras transversais):** aquela regra vale para erros HTTP do cliente (rede, 5xx). O `error` da run é dado de uma resposta `2xx` do contrato e é exibido como veio, mesmo com URL do step ou mensagem interna.
- Carregar os diffs como em `COMPLETED` (seção 3.5), tratando-os como parciais.
- Ações: só “Voltar para a suite” e “Ir para suites”. Sem “Atualizar status” (FAILED é final), sem “Continuar” (o contrato responde `400`) e sem atalho de nova run.
- Se “Atualizar status” de uma run `RUNNING` devolver `FAILED`, a tela passa ao estado FAILED.
- Limitações aceitas: o `role="alert"` anuncia o aviso também ao abrir uma run FAILED antiga, não só na transição; o bloco do erro não tem altura máxima, então um texto longo alonga o cartão.

### 3.5 Resultado e diffs

**Dados:** `Run` + `Diff[]`; carregar suite steps para resolver `step_id` em posição/método/path (o diff não os traz). A seção aparece em `COMPLETED` e em `FAILED` (DS-05). Layout redesenhado na **DS-07** (decisões do usuário de 2026-12-02); aparência em [flyer-visual-spec.md](./flyer-visual-spec.md) §5.4 e §7.

**Semântica (DS-07):**

- `passed` é `true` só quando **status e body** são iguais. Diferença só de headers aparece na tela, mas não reprova.
- `comparison` indica, por dimensão, `same`, `diff` ou `unknown` (`unknown` = dado não registrado, por exemplo runs antigas sem headers salvos). `body` nunca é `unknown`.
- Lados: em DUAL, `before` = **Base A** e `after` = **Base B**; em SINGLE, `before` = **BEFORE** e `after` = **AFTER**. Os rótulos vêm do `mode` da run, não do `variant` da resposta. Exibidos exatamente com essa caixa, sem `uppercase` por CSS.
- Diferença é evidência, não defeito: nunca usar vermelho para indicar diferença.

**Ordem (FE-15):** o front ordena os cards por `position` crescente, cruzando `step_id` com os steps, de forma estável (empate mantém a ordem recebida). O backend da branch `feat/compare-status-headers` já ordena, mas o do `main` não. Itens sem step correspondente (ou com os steps ainda carregando ou com falha) vão para o fim, na ordem recebida. O índice segue a mesma ordem dos cards.

**Limitações aceitas (FE-15):**

- Sem `comparison` (backend antigo), o indicador Status fica “sem dados” mesmo quando os dois `status_code` estão presentes.
- Ao ativar um link do índice, o h3 do card recebe o foco cerca de 129 px abaixo do topo da janela (soma do `scroll-padding-top` do flyer com o `scroll-margin-top` do card).

**Topo da seção (h2 “Resultados”), em ordem:**

1. **Resumo em uma linha** (`p.results-summary`): “{n} step(s) · {p} com status e body iguais · {f} com status ou body diferente” (concordância: “1 step”, “3 steps”).
2. **Detalhe das diferenças**, logo abaixo, só com as dimensões que tiverem contagem maior que zero: “Status diferente em {n} step(s) · Headers diferentes em {n} step(s) · Body diferente em {n} step(s)”. Itens `unknown` não entram na contagem. Se nenhuma dimensão tiver diferença, a linha não aparece.
3. Só em `FAILED`: “A execução falhou antes de concluir todos os steps; estes são apenas os resultados registrados até a falha.”.
4. Nota fixa: “Um step passa quando status e body são iguais. Diferenças só de headers aparecem, mas não reprovam. Diferença é evidência, não defeito.”.
5. Só se algum lado de algum item trouxer `headers` não nulo: “Alguns headers (como Date e Content-Length) são ignorados pela configuração do serviço e não aparecem como diferença.”.
6. Aviso “Steps indisponíveis” (quando `listSteps` falha), como antes.
7. **Índice** (sempre que houver entradas): navegação “Índice dos resultados” com uma linha por item, na mesma ordem dos cards. Cada linha tem um link com “Posição {n} · {MÉTODO} {path}” (ou “Carregando step…” / “Step xxxxxxxx…”) e, ao lado, os três indicadores compactos (Status, Headers, Body) com texto legível por leitor de tela. Ativar o link rola até o card e leva o foco ao título do card, sem recarregar a página. Sem filtro.

**Card por step** (`li` em caixa, um por item, com âncora própria), em ordem:

1. **Cabeçalho:** h3 com “Posição {n}”, método e path (ou “Carregando step…” enquanto os steps carregam; ou o fallback “Step xxxxxxxx…” com o ID completo no `title`, DS-02 D3). À direita, a tarja de `passed`: “Status e body iguais” (`true`) ou “Status ou body diferente” (`false`).
2. **Indicadores:** lista de definição com três pares, Status, Headers e Body, cada um com o texto “igual”, “diferente” ou “sem dados” (`unknown`), mais um glifo decorativo (=, ≠, ?) que nunca é a única pista. O Status mostra os códigos quando os dois lados existem: “igual (200)” ou “diferente (200 → 500)”.
3. **“O que mudou”** (h4):
   - sem nenhuma diferença (nenhuma dimensão `diff`, `header_changes` vazio e `diff_json` sem mudanças): “Nenhuma diferença registrada.”;
   - **Status** (se `diff`): “Base A 200 → Base B 500” (SINGLE: “BEFORE 200 → AFTER 500”);
   - **Headers** (se `header_changes` tiver itens): um item por header, na ordem recebida (por nome), com o nome e os valores de cada lado; `null` aparece como “(ausente)”;
   - **Body** (se `diff_json` tiver mudanças): um item por `path`, na ordem recebida, com os valores de cada lado (JSON serializado). Se algum valor for `null`, uma nota única: “null pode indicar valor nulo ou chave ausente naquele lado.”. Caminhos `$.lista.length` aparecem como qualquer outro;
   - **Body em texto** (mudança única com path `$.body`): a lista não repete os textos; mostra só “O body em texto (não JSON) é diferente entre os lados. Compare em “Respostas”.”. Se as respostas não estiverem disponíveis (lado `null` ou backend antigo), os dois textos aparecem aqui, como mudança comum;
   - `diff_json` `""`, `"[]"` ou nulo = sem mudanças de body. `diff_json` não interpretável: rótulo “Conteúdo não formatado (JSON inválido).” e o texto bruto escapado, como antes.
4. **“Respostas”** (h4): duas colunas, Base A | Base B (DUAL) ou BEFORE | AFTER (SINGLE). Lado a lado acima de 60rem; empilhadas (A antes de B) até 60rem. Sem abas. Cada coluna, em ordem:
   - título do lado;
   - **status code**, marcado como diferente quando `comparison.status = diff`;
   - **latência** e **bytes** absolutos (“120 ms”, “2.345 bytes”, número no locale do navegador);
   - **headers**: todos os que vierem, por nome (ordem alfabética sem distinção de caixa), com os nomes de `header_changes` destacados. Um header de `header_changes` ausente naquele lado aparece como “(ausente)”. `headers: null` → “Headers não registrados nesta run.”; objeto vazio → “Nenhum header.”. Os headers ignorados pela configuração (Date, Content-Length, X-Mock-Side no ambiente Docker) aparecem sem destaque;
   - **body** em bloco rolável (região com rótulo e foco por teclado): JSON formatado com indentação de 2 espaços e destaque das linhas que correspondem aos `path` do `diff_json`; texto não JSON exibido como veio, com o rótulo “Body em texto (não JSON)” e, se o body difere, o bloco inteiro marcado; body vazio → “(vazio)”.
   - Lado `null` → “Resposta não registrada.” no lugar do conteúdo da coluna.
5. **Deltas:** “Δ latência” e “Δ bytes” com sinal, B − A (DUAL) ou AFTER − BEFORE (SINGLE), como antes.

**Destaque dentro do body (DS-07, D4):**

- Path `$.a.b[0]`: marcar as linhas do nó correspondente em cada lado. Valor folha: a linha do valor. Objeto ou array: a subárvore inteira.
- `$.lista.length` (arrays de tamanhos diferentes): no lado com o array maior, marcar os elementos de índice maior ou igual ao tamanho do array menor.
- Path que não existe naquele lado: nada é marcado nesse lado. Path que o front não consegue resolver: sem destaque, mas a mudança continua na lista “O que mudou”.
- A lista “O que mudou” é o caminho acessível principal; o destaque nas colunas é complementar e nunca depende só de cor (marcador no início da linha).

**Bodies grandes:**

- Acima de **200 KB** (pelo `bytes` do lado; sem ele, pelo tamanho do texto serializado), o body daquele lado aparece sem formatação e sem destaque, com a nota “Body grande (mais de 200 KB): exibido sem formatação e sem destaque das diferenças.”.
- Quando o `bytes` do lado for de 1 MiB (1.048.576) ou mais, nota: “O serviço guarda até 1 MiB do body; o conteúdo exibido pode estar truncado.”.

**Recolher respostas (DS-07, D3; revoga a D-12 só neste caso):**

- Cards **sem nenhuma diferença** (mesma condição de “Nenhuma diferença registrada.”) mostram o bloco “Respostas” recolhido, com o botão “Mostrar respostas” / “Ocultar respostas” (`aria-expanded`, `aria-controls`). O foco fica no botão ao alternar.
- Cards com qualquer diferença, inclusive só de headers, mostram as respostas abertas e sem botão.
- `unknown` não conta como diferença.

**Dados sensíveis (DS-07, D8):** headers e bodies são exibidos como vieram, inclusive `Set-Cookie`, `Authorization` ecoado ou tokens no body. É uma exceção registrada à regra de não expor dados sensíveis, como a do `error` da run FAILED: são dados de resposta `2xx` do próprio serviço comparado. A UI não mascara nem oculta valores.

**Fora da tela:** `summary` em inglês (só no fallback abaixo), `body_hash` e `variant`.

**Backend antigo ou dados incompletos (degradação):**

- Sem `comparison`: tarja “Body igual”/“Body diferente” (semântica antiga de `passed`, só body); indicadores Status e Headers “sem dados” e Body pelo `passed`; o `summary` aparece no card, rotulado “Resumo do serviço:”, com `lang="en"`. Se nenhum item tiver `comparison`, o resumo do topo usa “{n} entrada(s) · {x} com body igual · {y} com body diferente” e a nota fixa vira “Este serviço não informou a comparação de status e headers; “Body igual/diferente” compara apenas o corpo da resposta.”.
- Sem `before` e `after` (campos ausentes): o bloco “Respostas” não aparece, e o card mostra “As respostas completas não foram informadas pelo serviço.”. Com um lado `null`: só aquela coluna mostra “Resposta não registrada.”.
- `header_changes` ausente ou `null` = lista vazia.

**Estados da seção:**

- Carregando: skeleton de 3 linhas. Erro: aviso de erro com “Tentar novamente” dentro.
- Vazio (lista nula/vazia): “A API não retornou entradas de diff para esta run.” em `COMPLETED` e “Nenhuma comparação foi registrada antes da falha.” em `FAILED`. Sem índice.
- As áreas roláveis (mudanças, bodies e conteúdo bruto) recebem foco pelo teclado e têm rótulo acessível.

**Não exibir:** `body_hash`, snapshots que não venham no diff, e qualquer inferência de sucesso de negócio a partir de `passed`.

### 3.6 Login — somente no Figma (fora do MVP, não implementar)

**Decisão (DS-02, 2026-10-16):** o login não é implementado na SPA, nem como tela visual. Existe apenas como conceito no Figma para discussão de produto. O conteúdo abaixo descreve esse conceito e não é requisito de implementação.

**Objetivo visual:** prever uma entrada do produto para discussão de produto/stakeholders, sem tratar autenticação como parte implementável do backend atual.

**Conteúdo proposto:** marca/nome Shadow API, título “Entrar”, campo de e-mail, campo de senha, controle para mostrar/ocultar senha e botão principal. Mensagens de erro e estado de submissão podem ser desenhados como estados do protótipo, mas não conectados a serviço.

**Limite técnico:** não há endpoint de login, usuário, sessão, recuperação de senha, cadastro ou autorização no contrato. Não chamar uma rota presumida, não armazenar credenciais e não proteger rotas com autenticação simulada. Até decisão e contrato próprios, o conceito fica só no Figma e o fluxo implementado começa em `/suites`.

### 3.7 Página 404 do frontend — `*`

**Objetivo:** orientar quando a URL cliente não corresponde a uma tela conhecida.

**Conteúdo:** título curto (“Página não encontrada”), explicação sem detalhes internos e ação principal “Ir para suites” apontando para `/suites`. Sem eyebrow nem rótulo acima do título (DS-03: nenhuma tela tem eyebrow, o que resolve DS02-12; mantido na DS-04). Título, explicação e ação ficam juntos num único cartão. Uma ação secundária “Voltar” pode usar o histórico do navegador; se não houver destino útil, a página ainda deve oferecer saída.

**Comportamento:**

- Configurar como rota fallback do roteador frontend; não criar chamada para endpoint `/404`.
- Para `GET /suites/{id}` ou `GET /runs/{id}` que responda `404`, apresentar estado de recurso não encontrado no contexto da tela (com retorno para suites). Pode compartilhar o visual, mas deve preservar a causa e não tratar a URL como rota cliente desconhecida.
- Para `404` ao submeter uma ação, manter formulário/contexto e mostrar erro recuperável apropriado; não redirecionar cegamente para o fallback. Exceção: `404` em `DELETE /suites/{id}` significa que a suite já não existe e leva à lista de suites com aviso informativo (§3.2, DS-06).
- Não incluir status HTTP, stack trace, URL interna ou payload bruto na mensagem de usuário. Exceção: o `error` de uma run `FAILED`, que é dado de resposta `2xx` (seção 3.4).

**Critério de aceite:** rota cliente desconhecida renderiza o fallback e oferece navegação para `/suites`; suite/run inexistente é explicada como recurso ausente, sem crash ou perda de saída.

## 4. Regras transversais para integração

- Normalizar listas `null` para `[]` no limite da camada de serviço.
- Não tentar parsear body de resposta `204 No Content`.
- Tolerar erros JSON `{ "error", "timestamp" }` e respostas não JSON em 404/405 e outros erros.
- Apresentar erro de rede/HTTP sem fallback que pareça sucesso; preservar formulário para correção/reenvio.
- Diferenciar loading inicial, submissão, estado vazio, estado de espera e erro recuperável.
- Não expor credenciais/sensíveis em logs nem em mensagens de erro. Exceção (DS-07): headers e bodies das respostas comparadas são exibidos como vieram na seção de resultados (§3.5).
- Datas no wire format são ISO-8601; formatar para locale na UI sem alterar valor enviado ao backend.

## 5. O que não está especificado — não bloquear o começo do frontend

Itens abaixo devem ser isolados para não exigir uma implementação inventada:

1. **Autenticação:** sem rotas/contrato; login é conceito apenas no Figma, sem rota `/login` na SPA; não integrar nem impor login no MVP.
2. **Persistência/descoberta de histórico:** sem listagem de runs. A tela de resultado é acessada pela run recém-retornada ou por ID conhecido/URL direta.
3. **Valores absolutos de snapshots/status HTTP:** resolvido na DS-07. O diff passou a trazer as duas respostas comparadas (status code, latência, bytes, headers e body). Continuam fora o `body_hash` e qualquer snapshot que não venha no diff.
4. **Intervenção SINGLE:** a API não executa nem verifica a ação externa; a UI apenas orienta e oferece continuação explícita.
5. **Extractors:** editar/executar de ponta a ponta só depois que execução estiver implementada no backend.
6. **Edição de suite:** renomear suite não tem operação documentada.

## 6. Critérios mínimos de aceite do primeiro corte

- Um usuário consegue listar/criar suite, abrir detalhes e adicionar/editar/remover steps com os payloads completos corretos.
- A ordem exibida e enviada corresponde a `position` crescente; todas as operações com body enviam JSON.
- DUAL envia os dois endpoints-base e navega para a run retornada; SINGLE exibe `WAITING_USER` e só continua após ação explícita.
- A tela de resultado apresenta somente campos acessíveis pelas rotas atuais e associa diffs a steps sem quebrar quando o step não for encontrado.
- Rotas cliente desconhecidas (incluindo `/login`) exibem 404 com saída para suites; login permanece só no Figma e não bloqueia o MVP.
- Listas nulas, `204`, erros JSON e erros não JSON não causam tela de sucesso falsa nem crash de parse.
- Estados de loading, vazio, erro, not-found e `WAITING_USER` são visíveis e recuperáveis conforme o fluxo.
- Run `FAILED` (DS-05) é exibida como estado final válido, com o aviso de falha, o `error` quando houver, os diffs parciais e só as ações de saída.
- Excluir suite (DS-06) só acontece após confirmação no detalhe; `204` e `404` levam à lista com aviso, e `409` mantém o diálogo aberto sem excluir nada.
