# Shadow API — estados funcionais das telas

Especificação de estados para apoiar design e implementação frontend. Complementa [frontend-screen-spec.md](./frontend-screen-spec.md); o contrato de API em [backend-api.md](../backend/backend-api.md) prevalece sobre qualquer representação visual.

O arquivo [Shadow API — Visão do Produto no Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0) é referência visual inicial. Este documento define comportamento, estados e limitações; não presume que cada estado já esteja desenhado no Figma.

## Regras transversais

- Diferenciar carregamento inicial, ação em andamento, sucesso, vazio, erro e ausência de recurso. Não apresentar erro ou resposta parcial como sucesso completo.
- Listas `null` e `[]` representam estado sem itens; normalizar `null` para `[]` na camada de serviço.
- Erros podem vir como `{ "error", "timestamp" }` ou sem JSON. Tentar ler o envelope quando possível, mas oferecer mensagem segura e recuperável se o body estiver ausente, não JSON ou inesperado.
- Em falha, preservar os dados digitados e o contexto da tela sempre que possível. Não exibir stack trace, credenciais, URL interna ou body bruto de erro.
- Desabilitar apenas a ação submetida enquanto estiver pendente, para prevenir envio duplo; indicar visualmente o processamento.
- Não criar estados que dependam de dados indisponíveis: não há listagem de runs nem snapshots fora do diff. Desde a DS-07, o diff traz as duas respostas comparadas (status code, latência, bytes, headers e body); o `body_hash` não é exibido.
- Aparência dos estados com a identidade flyer sobre o layout de trabalho (skeleton em caixas com pulso sutil, avisos accent/ink/laser sem âmbar, tarjas de estado e de `passed`): [flyer-visual-spec.md](./flyer-visual-spec.md). O app não tem elementos decorativos animados (sem hero, lasers nem faixa, DS-04); nenhum elemento visual indica estado, progresso ou atualização sem texto.
- Em erro de carregamento recuperável, “Tentar novamente” fica dentro do aviso de erro; ações de saída (“Voltar para suites”, “Ir para suites”) ficam fora dele (DS-04).
- Só é região viva (`role="status"`/`alert`) o aviso que aparece ou muda em resposta a uma ação ou resposta da API. Texto que muda a cada tecla digitada não é região viva.

## 1. Suites — `/suites`

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Carregando | `GET /suites` pendente na entrada/refresh | Manter estrutura da página e mostrar placeholder/skeleton da lista. Não mostrar estado vazio antes da resposta. |
| Vazio | Resposta `200` com `null` ou `[]` | Texto “Ainda não há suites. Use “Nova suite” para criar a primeira.”. A ação “Nova suite” fica só no cabeçalho da seção “Suas suites”, sem um segundo botão no estado vazio (DS-02 D1; posição revista na DS-04). |
| Sucesso | Resposta `200` com suites | Exibir nome e ação para abrir cada suite. Não exibir busca, paginação nem rename (sem contrato). A lista não tem ação de excluir: a exclusão fica só no detalhe (DS-06). |
| Suite excluída | Chegada à lista vinda de uma exclusão no detalhe (`204`) | Aviso informativo com `role="status"` no topo do cartão “Suas suites”, antes dos itens: “Suite “{nome}” excluída.”. A lista é carregada de novo e já não traz a suite. O aviso não volta ao recarregar a página e fica visível até sair dela (DS-06). |
| Suite já excluída | Chegada à lista vinda de uma exclusão que respondeu `404` | Mesmo aviso informativo, com o texto “A suite já tinha sido excluída.” (DS-06). |
| Erro | Falha de rede ou resposta HTTP não-2xx | Mensagem recuperável e ação para tentar carregar novamente. Não substituir silenciosamente pela lista vazia. |
| Criando | `POST /suites` pendente | Preservar o nome digitado, indicar progresso e impedir envio duplo. |
| Validação | Nome vazio antes do POST ou falha de validação da API | Associar mensagem ao campo/formulário; não enviar quando o nome estiver vazio. |
| Criada | `POST /suites` responde `201 Suite` | Navegar para `/suites/:id` usando o ID retornado; evitar toast que sugira sucesso se não houver navegação possível. |
| Falha ao criar | POST não-2xx, rede ou body de sucesso inválido | Manter formulário e valor digitado, mostrar erro recuperável. Não navegar. |

**Confirmação destrutiva:** a exclusão de suite é confirmada no detalhe da suite (seção 2, DS-06), nunca na lista. Renomear suite continua sem contrato.

## 2. Detalhe da suite — `/suites/:suiteId`

A tela carrega `GET /suites/{suiteId}` e `GET /suites/{suiteId}/steps`. Tratar o carregamento e falha de cada recurso com clareza; um erro no carregamento dos steps não deve parecer uma suite sem steps.

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Carregando | Consultas iniciais pendentes | Exibir shell/skeleton da suite e da lista de steps; não apresentar formulário vazio como se fosse um novo step antes de saber o resultado. |
| Suite não encontrada | `GET /suites/{id}` responde `404` | Mensagem contextual “Suite não encontrada” e ação de retorno a `/suites`. Não tratar como URL cliente desconhecida. |
| Erro ao carregar suite | Rede ou resposta não-2xx diferente de 404 | Erro no cabeçalho/conteúdo da suite com tentativa de recarregar; não inventar nome ou ID alternativo. |
| Erro ao carregar steps | `GET /suites/{id}/steps` falha | Preservar cabeçalho se a suite carregou; mostrar erro somente na região de steps e permitir repetir a consulta. Não converter falha em estado vazio. |
| Sem steps | Resposta de steps `null` ou `[]` | Estado vazio da lista com ação para adicionar o primeiro step. |
| Sucesso | Suite e lista carregadas | Exibir steps em ordem crescente de `position`, com método/path; seleção abre edição. |
| Editando/adicionando | Formulário local aberto | Mostrar validação local; `headers_json` deve ser JSON sintaticamente válido e enviado como string. `extractors_json` continua `null` em novo step; em step existente deve ser preservado se não editável. |
| Salvando | `POST /suites/{id}/steps` ou `PUT /steps/{id}` pendente | Indicar progresso no botão e impedir repetição. Para PUT, enviar StepInput completo. |
| Salvo | POST responde `201 Step` ou PUT `200 Step` | Atualizar lista/formulário com o Step retornado e manter ordem por `position`. |
| Falha ao salvar | Validação `400`, `404`, `415`, erro não JSON ou rede | Preservar formulário; mostrar mensagem segura e permitir corrigir/tentar novamente. |
| Remoção confirmada | Usuário confirma remoção de step | Só então chamar `DELETE /steps/{id}`. Enquanto pendente, impedir outra remoção do mesmo step. |
| Remoção cancelada | Usuário cancela confirmação | Fechar confirmação sem mutar ou remover item da lista. |
| Step removido | DELETE responde `204 No Content` | Remover da lista e confirmar a conclusão; não tentar parsear body JSON. |
| Falha ao remover | DELETE não-2xx/rede | Manter step na lista; exibir erro recuperável. Não simular remoção otimista permanente. |

### Confirmação destrutiva: remover step

- Mostrar identificação suficiente do step (método e path; posição se necessário) e informar que a remoção não tem desfazer documentado.
- Ações explícitas “Cancelar” e “Remover step”; fechar o diálogo ou pressionar Enter não deve confirmar implicitamente.
- “Remover step” usa estilo destrutivo próprio: contorno vermelho (laser) de 2 px, texto claro, sem preenchimento vermelho, contraste AA e foco visível, distinto do botão primário (DS-02, revisto na DS-03). O foco inicial fica em “Cancelar”. Durante a remoção pendente, o botão mostra “Removendo...” e ambos ficam desabilitados.
- O diálogo não tem botão de fechar (X) e não fecha no clique fora. Esc equivale a “Cancelar”, exceto durante a remoção pendente, quando é ignorado. Ao fechar, o foco volta ao gatilho, ou ao h1 da página se o gatilho não existir mais.
- A confirmação só precede o DELETE. Não criar confirmação para adicionar/editar.

### Excluir suite (DS-06)

Contrato: `DELETE /suites/{id}` apaga a suite com steps, runs, snapshots e diffs, sem desfazer. Responde `204`, `404` se a suite não existe e `409` se alguma run da suite está `RUNNING` (nada é apagado). A rota ainda está só na branch `feat/delete-suite` do backend.

**Gatilho:** último cartão da tela, depois do cartão de steps, com h2 “Excluir suite”, a frase “Apaga a suite com os steps, as runs e os resultados. Não tem desfazer.” e o botão secundário “Excluir suite”. Só existe com a suite carregada (inclusive com os steps carregando, com erro ou vazios); não aparece nos estados de suite carregando, não encontrada ou com erro.

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Confirmando | Usuário aciona “Excluir suite” | Diálogo “Excluir suite?” com o nome da suite em negrito (quebra se for longo) e “({n} step)”/“({n} steps)” só se os steps carregaram; texto “Os steps, as runs (inclusive as aguardando continuação) e os resultados desta suite também serão excluídos. Esta ação não tem desfazer.”. Ações “Cancelar” e “Excluir suite” (destrutivo). Não pede para digitar o nome. |
| Cancelado | “Cancelar” ou Esc | Fecha sem chamar a API; o foco volta ao botão “Excluir suite”. |
| Excluindo | `DELETE /suites/{id}` pendente | Botão mostra “Excluindo...”; os dois botões ficam desabilitados e Esc é ignorado. |
| Excluída | `204 No Content` | Navega para `/suites` substituindo a entrada do histórico, com o aviso “Suite “{nome}” excluída.” (seção 1). O foco vai para o h1 “Suites”. Não parsear body. |
| Já excluída | `404` | Tratado como exclusão concluída: navega para `/suites` (substituindo o histórico) com o aviso informativo “A suite já tinha sido excluída.”. Exceção à regra “Ação retornou `404`” da seção 5. |
| Run em andamento | `409` | Diálogo continua aberto com aviso de erro (`role="alert"`): “Esta suite tem uma run em andamento. Aguarde a run terminar e tente de novo. Nada foi excluído.”. O texto do backend (em inglês) não aparece. O usuário pode tentar de novo ou cancelar. |
| Falha | 5xx, rede ou outro erro | Diálogo continua aberto com a mensagem segura genérica do cliente; nada sai da tela. |

- O diálogo segue as mesmas regras de foco e teclado do diálogo de remover step: sem X, não fecha no clique fora, foco inicial em “Cancelar”, Enter não confirma implicitamente.
- Runs da suite apagada passam a responder `404` e caem no estado “Run não encontrada” existente (seção 4), sem texto novo.
- **Limitações aceitas:** quando o pedido falha e o diálogo mostra o erro, o foco fica no `body`, não num controle do diálogo (como no diálogo de remover step). O aviso de sucesso na lista não some sozinho nem tem botão de fechar; fica até o usuário sair da página.

## 3. Nova run — `/runs/new`

Se não houver `suiteId` válido na URL, carregar suites para seleção. Quando há seleção por ID, confirmar/carregar a suite conforme o fluxo especificado antes de habilitar submit. Modos DUAL e SINGLE exibem somente campos pertinentes.

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Carregando suites | Necessário buscar opções e `GET /suites` pendente | Indicar carregamento no seletor; manter ação principal indisponível até existir suite selecionável. |
| Sem suites | Resposta `null`/`[]` | Explicar que é necessário criar uma suite e oferecer navegação para `/suites`; não mostrar formulário executável. |
| Seleção inválida/não encontrada | Suite selecionada não existe (`404`) | Mostrar erro junto ao seletor/formulário e pedir seleção de suite válida; não submeter run. |
| Formulário pronto | Suite e modo selecionados | DUAL: `base_a` e `base_b`. SINGLE: `base`. Exibir resumo disponível da suite e número de steps apenas se carregado. |
| Validação local | Suite/base obrigatória vazia | Associar mensagens aos campos; não enviar. Não inventar validações adicionais de URL além de presença/não vazio sem decisão de produto/API. |
| Iniciando DUAL | `POST /runs/dual` pendente | Indicar que a suite está sendo executada; impedir duplo envio. Não usar porcentagem nem afirmar progresso por step sem informação de progresso disponível. |
| DUAL concluída | `POST /runs/dual` responde `201 Run` | A execução é síncrona; navegar para `/runs/:runId` usando ID retornado e estado recebido (`COMPLETED` ou `FAILED`). |
| Iniciando SINGLE | `POST /runs/single/start` pendente | Indicar captura inicial; impedir duplo envio e manter campos até resposta. |
| SINGLE aguardando usuário | POST responde `201 Run` em `WAITING_USER` | Navegar para a run e mostrar instrução da etapa externa; não continuar automaticamente. |
| Run criada em `FAILED` (DS-05) | `POST /runs/dual` ou `/runs/single/start` responde `201 Run` em `FAILED` | É sucesso HTTP: navegar para a run, que mostra o estado FAILED (seção 4). Não tratar como “Falha ao iniciar” nem manter o usuário no formulário. |
| Falha ao iniciar | POST não-2xx, rede ou resposta inválida | Preservar seleção e bases, mostrar erro recuperável sem sugerir run concluída. Erros podem não ser JSON. |

Não há confirmação destrutiva na configuração da run. O início dispara execuções reais contra os serviços-alvo; a ação principal deve explicitar “Iniciar comparação” e os valores das bases selecionadas. O aviso “Execução real”, que repete as bases enquanto o usuário digita, é texto estático e não região viva, para o leitor de tela não falar a cada tecla (DS-03).

## 4. Run e diffs — `/runs/:runId`

Buscar `GET /runs/{id}`. Usar modo/estado retornados para escolher o painel. Buscar diffs e steps associados quando apropriado; não tratar lista vazia enquanto SINGLE aguarda continuação como resultado final.

**Identidade (DS-02, layout da DS-04):** com a run carregada, o h1 é “Run DUAL” ou “Run SINGLE” e, abaixo da descrição, ficam o estado em badge textual e o ID da run, visível, selecionável e com botão “Copiar ID”. Detalhes, avisos, ações de estado e resultados ficam num único cartão, que termina com as ações de saída “Voltar para a suite” (`/suites/:suite_id`) e “Ir para suites”. Nos estados sem run carregada, o h1 permanece genérico e a saída é “Ir para suites”.

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Carregando run | `GET /runs/{id}` pendente | Mostrar shell de resultado em carregamento, sem simular sucesso ou diffs vazios. |
| Run não encontrada | `GET /runs/{id}` responde `404` | Estado contextual “Run não encontrada” e ação para `/suites`. Não presumir que existe histórico navegável. |
| Erro ao carregar run | Rede ou HTTP não-2xx diferente de 404 | Erro recuperável com ação de repetir consulta; não exibir dados antigos como atuais sem distingui-los. |
| RUNNING | Run conhecida responde com estado intermediário | Mostrar “Em andamento” sem declarar concluída e oferecer ação explícita “Atualizar status”, que refaz `GET /runs/{id}`. Não fazer polling automático. |
| Atualizando status | Usuário aciona “Atualizar status” enquanto a run está `RUNNING` | Mostrar loading na ação/região de status e impedir chamadas duplicadas; manter os dados atuais da run visíveis durante a consulta. |
| Falha ao atualizar status | A consulta manual `GET /runs/{id}` falha | Manter visíveis os últimos dados conhecidos da run, indicar que a atualização falhou e permitir tentar novamente. Não substituir o estado conhecido por erro nem sugerir que houve mudança. |
| ID copiado | Usuário aciona “Copiar ID” e a cópia funciona | Confirmação curta anunciada (“ID copiado”); foco permanece no botão; nenhum outro dado muda. |
| Falha ao copiar ID | Área de transferência indisponível ou negada | Mensagem “Não foi possível copiar. Selecione o ID e copie manualmente.”; o ID continua visível e selecionável. |
| DUAL em `WAITING_USER` (não previsto) | Run `DUAL` responde `WAITING_USER` | Badge “Aguardando intervenção”, metadados e mensagem neutra: “O serviço informou um estado não previsto para uma run DUAL. Não há ação disponível nesta tela.” Sem “Continuar”, sem carregar diffs; manter “Voltar para a suite” e “Ir para suites”. |
| SINGLE — aguardando intervenção | Run `SINGLE` responde `WAITING_USER` | Explicar que a intervenção ocorre fora do produto. Exibir ação explícita para continuar; não chamar `/continue` automaticamente nem rotular diffs como finais. Em 360 px, a ação fica perto de 960 px do topo (DS-04; cerca de 998 px aceito na FE-12), com os pares Modo/Estado e Base A/Base B lado a lado em todas as larguras. |
| Continuação pendente | Usuário aciona “Continuar e comparar AFTER”; POST sem body em andamento | Desabilitar a ação para impedir envio duplo e mostrar progresso indeterminado; manter o estado/contexto. |
| SINGLE concluída | `POST /runs/{id}/continue` responde `200 Run` | Atualizar a run e buscar/exibir diffs associados. Estado `COMPLETED` ou `FAILED`; em `FAILED`, a tela passa ao estado FAILED abaixo (não é falha da continuação). |
| FAILED (DS-05) | Run (DUAL ou SINGLE) carregada, criada, atualizada ou continuada responde `status: FAILED` | Tarja ink e item Estado “Falhou” (mesma cor de “Concluída”; o texto diferencia). Aviso laser com `role="alert"`, título “Execução falhou” e “A execução foi interrompida por uma falha. Os resultados abaixo, se houver, são parciais.”. Se houver `error` (texto não vazio): “Detalhe técnico informado pelo serviço:” e o texto cru em bloco monoespaçado (`pre.run-error`, quebra preservada, quebra em qualquer ponto, sem fundo vermelho). Diffs carregados como em `COMPLETED`, tratados como parciais. Ações: só “Voltar para a suite” e “Ir para suites”; sem “Atualizar status”, “Continuar” (o contrato responde `400`) nem nova run. |
| FAILED sem `error` | `error` ausente, `null` ou vazio | Só a frase do aviso, sem o rótulo nem o bloco do detalhe técnico. |
| Falha ao continuar | POST falha, inclusive erro não JSON ou rede | Manter a run em estado visível de espera se essa for a última resposta conhecida; explicar que não foi possível confirmar a continuação e permitir nova tentativa sem iniciar outra run. |
| Carregando diffs | `GET /runs/{id}/diffs` pendente depois de estado que permite resultado | Mostrar skeleton somente na região de diffs; manter metadados da run visíveis. |
| Diffs disponíveis (DS-07) | API retorna uma ou mais entradas | Layout completo em [frontend-screen-spec.md](./frontend-screen-spec.md) §3.5. Topo: resumo “{n} step(s) · {p} com status e body iguais · {f} com status ou body diferente”, linha de detalhe por dimensão (só as com contagem > 0), nota de FAILED (se for o caso), nota fixa sobre `passed`, nota de headers ignorados (se houver headers) e índice com âncoras para os cards. Cada card (`li` em caixa, ordenado de forma estável por `position` do step correspondente; itens sem step correspondente no fim, na ordem recebida, FE-15): h3 com “Posição {n}”, método e path (ou “Carregando step…” / “Step xxxxxxxx…”, DS-02 D3); tarja “Status e body iguais” / “Status ou body diferente”; indicadores Status/Headers/Body (“igual”, “diferente”, “sem dados”); “O que mudou”; “Respostas” em duas colunas (Base A/Base B ou BEFORE/AFTER) com status code, latência, bytes, headers e body; deltas. Rótulos sem `uppercase`. As áreas roláveis recebem foco pelo teclado e têm rótulo acessível. |
| Card sem nenhuma diferença | Nenhuma dimensão `diff`, `header_changes` vazio e `diff_json` sem mudanças | “O que mudou” mostra “Nenhuma diferença registrada.”. “Respostas” fica recolhido, com o botão “Mostrar respostas”/“Ocultar respostas” (`aria-expanded`); o foco permanece no botão. `unknown` não conta como diferença. Revoga a D-12 (“todos abertos”) só para esses cards. |
| Card com diferença só de headers | `passed: true` e `comparison.headers = diff` | Tarja “Status e body iguais”, indicador Headers “diferente”, lista de headers em “O que mudou” e respostas abertas. |
| Status `unknown` ou headers `unknown` | `comparison.status`/`headers` = `unknown` (runs antigas) | Indicador com “sem dados”; não entra nas contagens do topo. Com `headers: null` no lado: “Headers não registrados nesta run.” |
| Body em texto (não JSON) | Única mudança com path `$.body` | “O que mudou” mostra só “O body em texto (não JSON) é diferente entre os lados. Compare em “Respostas”.”; as colunas mostram os textos como vieram, rotulados “Body em texto (não JSON)”, com o bloco inteiro marcado. Sem respostas disponíveis, os dois textos aparecem em “O que mudou”. |
| Valores `null` nas mudanças | Algum `before`/`after` de `diff_json` é `null` | Exibir `null` e a nota única “null pode indicar valor nulo ou chave ausente naquele lado.”. |
| Body grande | `bytes` do lado (ou o texto serializado) acima de 200 KB | Body daquele lado sem formatação e sem destaque, com “Body grande (mais de 200 KB): exibido sem formatação e sem destaque das diferenças.”. A lista “O que mudou” continua completa. |
| Body possivelmente truncado | `bytes` do lado ≥ 1 MiB | Nota “O serviço guarda até 1 MiB do body; o conteúdo exibido pode estar truncado.”. |
| Lado não registrado | `before` ou `after` = `null` | A coluna mostra “Resposta não registrada.”; a outra coluna e “O que mudou” seguem normais. |
| Backend sem `comparison` | Diff sem `comparison` (backend antigo) | Tarja “Body igual”/“Body diferente” (semântica antiga), Status e Headers “sem dados”, `summary` exibido como “Resumo do serviço:” (`lang="en"`). Se nenhum item tiver `comparison`, resumo e nota do topo voltam ao formato antigo (spec §3.5). |
| Backend sem respostas | Diff sem os campos `before`/`after` | Sem bloco “Respostas”; o card mostra “As respostas completas não foram informadas pelo serviço.”. |
| Sem entradas de diff | Resposta `null` ou `[]` após conclusão | Informar que a API não retornou entradas de diff (“A API não retornou entradas de diff para esta run.”). Sem índice. Não inferir por isso que todos os steps passaram ou que os bodies são iguais. |
| Sem entradas de diff em FAILED | Resposta `null` ou `[]` com a run em `FAILED` | “Nenhuma comparação foi registrada antes da falha.” |
| Falha ao carregar diffs | Run carregada, mas rota de diffs falha | Preservar metadados/estado; mostrar erro na seção de comparação e permitir tentar buscar diffs novamente. |
| `diff_json` vazio | `""`, `"[]"` ou nulo | Sem mudanças de body (não é “JSON inválido”). |
| `diff_json` inválido | String não pode ser interpretada como JSON | Rótulo “Conteúdo não formatado (JSON inválido).” e o texto escapado. Nunca inserir como HTML. |

**Semântica de resultado (DS-07):** `passed` é `true` só quando status e body são iguais; diferença só de headers aparece, mas não reprova. Em DUAL, `before` = Base A e `after` = Base B; em SINGLE, `before` = BEFORE e `after` = AFTER (rótulos pelo `mode` da run). Os deltas são B − A em DUAL e AFTER − BEFORE em SINGLE; valores negativos são válidos. O diff traz status code, latência, bytes, headers e body de cada lado; o `body_hash` não é exibido, e o `summary` em inglês só aparece na degradação. Headers e bodies são exibidos como vieram, inclusive dados sensíveis (exceção registrada, spec §3.5). Diferença é evidência, não defeito.

**Teclado e foco dos resultados (DS-07):** ordem de Tab: links do índice, depois, em cada card, região de mudanças, botão “Mostrar respostas” (se houver), body do primeiro lado e body do segundo lado. Ativar um link do índice leva o foco ao título do card. O destaque de linhas no body nunca depende só de cor (marcador no início da linha).

**Limitações aceitas (FE-15):** sem `comparison` (backend antigo), o indicador Status fica “sem dados” mesmo com os dois `status_code` presentes; o foco levado pelo link do índice cai no h3 do card cerca de 129 px abaixo do topo da janela (`scroll-padding-top` do flyer somado ao `scroll-margin-top` do card).

**FAILED — exceção e limitações (DS-05):** a regra de não expor URL, stack ou corpo bruto vale para erros HTTP do cliente (rede, 5xx). O `error` da run FAILED é dado de uma resposta `2xx` do contrato e é mostrado como veio, mesmo com a URL do step. Limitações aceitas: o `role="alert"` anuncia o aviso também ao abrir uma run FAILED antiga, não só na transição; o bloco do erro não tem altura máxima, então um texto longo alonga o cartão. Teclado e foco não mudam: o aviso não recebe foco nem tem controles, e a ordem de Tab segue Copiar ID, link da suite, resultados e rodapé. Em 360 px, o bloco do erro quebra linha sem rolagem horizontal.

**Histórico:** não há endpoint `GET /runs`; a navegação para resultado vem da run criada ou de um ID conhecido/URL direta. Não criar estado de histórico vazio, paginação ou busca de execuções.

## 5. 404 — fallback de rota do frontend

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Rota cliente desconhecida | Nenhuma rota frontend corresponde à URL (inclui `/login`, que não é rota da SPA) | Página com título “Página não encontrada” (alinhado à spec §3.7), sem eyebrow, sem detalhe interno nem status HTTP; ação primária “Ir para suites”. “Voltar” pode ser secundária, nunca a única saída. |
| Recurso não encontrado | Rota conhecida de suite/run, mas GET de recurso responde `404` | Estado contextual na tela de suite/run (“Suite não encontrada” / “Run não encontrada”) com saída para `/suites`; não renderizar o fallback global como se a URL fosse desconhecida. |
| Ação retornou `404` | POST/PUT/DELETE retorna 404 | Preservar formulário e contexto, mostrar falha segura e permitir correção/retorno; não redirecionar automaticamente para a página global. Exceção: `404` em `DELETE /suites/{id}` leva à lista de suites com aviso informativo (seção 2, DS-06). |

Não existe endpoint backend `/404`; esta é uma rota fallback do roteador frontend. Se não houver histórico útil no navegador, a ação para suites continua disponível.

## Referência visual pendente de revisão

- **Figma:** esta especificação foi fechada com base em `frontend-screen-spec.md` e no contrato de backend. Os detalhes visuais dos estados devem ser comparados com os slides/frames de Design em uma revisão futura, quando a referência Figma estiver acessível; essa pendência visual não bloqueia a definição funcional atual. **Status (2026-10-16, DS-02):** revisão spec x código concluída em [visual-review.md](./visual-review.md). A comparação com o Figma continua **pendente/bloqueada**: o MCP do Figma exige acesso de edição ao arquivo e a conta não tem. Alternativas: o dono compartilhar o arquivo como editor, ou o usuário exportar os slides em PNG. Divergências puramente visuais encontradas depois serão registradas como proposta, sem aplicação sem decisão do usuário.

## Critérios de revisão

- Cada estado tem gatilho, conteúdo e ação de recuperação claros.
- Estados vazios nunca mascaram erro de carregamento.
- Remoção de step exige confirmação e DELETE bem-sucedido antes de removê-lo da UI.
- Exclusão de suite exige confirmação no detalhe; `409` e falhas mantêm o diálogo aberto sem excluir nada (DS-06).
- SINGLE só avança após a ação explícita de continuação.
- Run FAILED é estado final válido: aviso de falha, detalhe técnico quando houver, diffs parciais e só ações de saída.
- A tela de run não inventa histórico, snapshots ou campos que o backend não retorna, e degrada sem quebrar quando o diff não traz `comparison` ou as respostas (DS-07).
- Cada card de resultado identifica o step (posição, método, path) e mostra Status, Headers e Body como texto, sem depender de cor (DS-07).
- Fallback de rota cliente está separado dos 404 de recursos e de operações.
