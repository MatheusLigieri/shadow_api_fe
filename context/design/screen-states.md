# Shadow API — estados funcionais das telas

Especificação de estados para apoiar design e implementação frontend. Complementa [frontend-screen-spec.md](./frontend-screen-spec.md); o contrato de API em [backend-api.md](../backend/backend-api.md) prevalece sobre qualquer representação visual.

O arquivo [Shadow API — Visão do Produto no Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0) é referência visual inicial. Este documento define comportamento, estados e limitações; não presume que cada estado já esteja desenhado no Figma.

## Regras transversais

- Diferenciar carregamento inicial, ação em andamento, sucesso, vazio, erro e ausência de recurso. Não apresentar erro ou resposta parcial como sucesso completo.
- Listas `null` e `[]` representam estado sem itens; normalizar `null` para `[]` na camada de serviço.
- Erros podem vir como `{ "error", "timestamp" }` ou sem JSON. Tentar ler o envelope quando possível, mas oferecer mensagem segura e recuperável se o body estiver ausente, não JSON ou inesperado.
- Em falha, preservar os dados digitados e o contexto da tela sempre que possível. Não exibir stack trace, credenciais, URL interna ou body bruto de erro.
- Desabilitar apenas a ação submetida enquanto estiver pendente, para prevenir envio duplo; indicar visualmente o processamento.
- Não criar estados que dependam de dados indisponíveis: não há listagem de runs, snapshots brutos, status HTTP por base ou métricas absolutas por base nas rotas documentadas.

## 1. Suites — `/suites`

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Carregando | `GET /suites` pendente na entrada/refresh | Manter estrutura da página e mostrar placeholder/skeleton da lista. Não mostrar estado vazio antes da resposta. |
| Vazio | Resposta `200` com `null` ou `[]` | Mensagem de que ainda não há suites e ação “Nova suite”. |
| Sucesso | Resposta `200` com suites | Exibir nome e ação para abrir cada suite. Não exibir busca, paginação, rename ou delete sem contrato. |
| Erro | Falha de rede ou resposta HTTP não-2xx | Mensagem recuperável e ação para tentar carregar novamente. Não substituir silenciosamente pela lista vazia. |
| Criando | `POST /suites` pendente | Preservar o nome digitado, indicar progresso e impedir envio duplo. |
| Validação | Nome vazio antes do POST ou falha de validação da API | Associar mensagem ao campo/formulário; não enviar quando o nome estiver vazio. |
| Criada | `POST /suites` responde `201 Suite` | Navegar para `/suites/:id` usando o ID retornado; evitar toast que sugira sucesso se não houver navegação possível. |
| Falha ao criar | POST não-2xx, rede ou body de sucesso inválido | Manter formulário e valor digitado, mostrar erro recuperável. Não navegar. |

**Confirmação destrutiva:** não se aplica à suite; o backend não oferece exclusão ou renomeação de suite.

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
- “Remover step” usa estilo destrutivo próprio (vermelho/rose, contraste AA, foco visível), distinto do botão primário; o foco inicial fica em “Cancelar”. Durante a remoção pendente, o botão mostra “Removendo...” e ambos ficam desabilitados.
- A confirmação só precede o DELETE. Não criar confirmação para adicionar/editar.
- Suite não pode ser apagada pela API atual; não desenhar ação de exclusão da suite.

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
| DUAL concluída | `POST /runs/dual` responde `201 Run` | A execução é síncrona; navegar para `/runs/:runId` usando ID retornado e estado recebido (esperado `COMPLETED`). |
| Iniciando SINGLE | `POST /runs/single/start` pendente | Indicar captura inicial; impedir duplo envio e manter campos até resposta. |
| SINGLE aguardando usuário | POST responde `201 Run` em `WAITING_USER` | Navegar para a run e mostrar instrução da etapa externa; não continuar automaticamente. |
| Falha ao iniciar | POST não-2xx, rede ou resposta inválida | Preservar seleção e bases, mostrar erro recuperável sem sugerir run concluída. Erros podem não ser JSON. |

Não há confirmação destrutiva na configuração da run. O início dispara execuções reais contra os serviços-alvo; a ação principal deve explicitar “Iniciar comparação” e os valores das bases selecionadas.

## 4. Run e diffs — `/runs/:runId`

Buscar `GET /runs/{id}`. Usar modo/estado retornados para escolher o painel. Buscar diffs e steps associados quando apropriado; não tratar lista vazia enquanto SINGLE aguarda continuação como resultado final.

**Identidade (DS-02):** com a run carregada, o h1 é “Run DUAL” ou “Run SINGLE” e o estado aparece em badge textual ao lado. O ID da run fica visível, selecionável e com botão “Copiar ID”. Ações de saída: “Voltar para a suite” (`/suites/:suite_id`) e “Ir para suites”. Nos estados sem run carregada, o h1 permanece genérico.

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
| SINGLE — aguardando intervenção | Run `SINGLE` responde `WAITING_USER` | Explicar que a intervenção ocorre fora do produto. Exibir ação explícita para continuar; não chamar `/continue` automaticamente nem rotular diffs como finais. |
| Continuação pendente | Usuário aciona “Continuar e comparar AFTER”; POST sem body em andamento | Desabilitar a ação para impedir envio duplo e mostrar progresso indeterminado; manter o estado/contexto. |
| SINGLE concluída | `POST /runs/{id}/continue` responde `200 Run` | Atualizar a run e buscar/exibir diffs associados. Estado esperado `COMPLETED`. |
| Falha ao continuar | POST falha, inclusive erro não JSON ou rede | Manter a run em estado visível de espera se essa for a última resposta conhecida; explicar que não foi possível confirmar a continuação e permitir nova tentativa sem iniciar outra run. |
| Carregando diffs | `GET /runs/{id}/diffs` pendente depois de estado que permite resultado | Mostrar skeleton somente na região de diffs; manter metadados da run visíveis. |
| Diffs disponíveis | API retorna uma ou mais entradas | Mostrar `passed`, `summary`, `diff_json` formatado com fallback seguro, `delta_latency_ms` e `delta_bytes`; associar `step_id` aos steps quando disponíveis. Lados das mudanças: “BEFORE”/“AFTER” em SINGLE; em DUAL, “before”/“after” com a nota neutra única “Em DUAL, before/after são os lados informados pelo backend; a correspondência com as bases A e B ainda não foi confirmada.” |
| Sem entradas de diff | Resposta `null` ou `[]` após conclusão | Informar que a API não retornou entradas de diff. Não inferir por isso que todos os steps passaram ou que os bodies são iguais. |
| Falha ao carregar diffs | Run carregada, mas rota de diffs falha | Preservar metadados/estado; mostrar erro na seção de comparação e permitir tentar buscar diffs novamente. |
| `diff_json` inválido | String não pode ser interpretada como JSON | Manter `summary`; exibir conteúdo como texto escapado e identificado como não formatado. Nunca inserir como HTML. |

**Semântica de resultado:** `passed` compara bodies, não status HTTP. Os deltas são B − A em DUAL e AFTER − BEFORE em SINGLE; valores negativos são válidos. A resposta Diff não contém status HTTP por snapshot, corpos brutos ou latência/bytes absolutos de cada lado. Não apresentar esses campos como se fossem disponíveis.

**Histórico:** não há endpoint `GET /runs`; a navegação para resultado vem da run criada ou de um ID conhecido/URL direta. Não criar estado de histórico vazio, paginação ou busca de execuções.

## 5. 404 — fallback de rota do frontend

| Estado | Quando | Apresentação e ações |
|---|---|---|
| Rota cliente desconhecida | Nenhuma rota frontend corresponde à URL (inclui `/login`, que não é rota da SPA) | Página com título “Página não encontrada” (alinhado à spec §3.7), sem detalhe interno nem status HTTP; ação primária “Ir para suites”. “Voltar” pode ser secundária, nunca a única saída. |
| Recurso não encontrado | Rota conhecida de suite/run, mas GET de recurso responde `404` | Estado contextual na tela de suite/run (“Suite não encontrada” / “Run não encontrada”) com saída para `/suites`; não renderizar o fallback global como se a URL fosse desconhecida. |
| Ação retornou `404` | POST/PUT/DELETE retorna 404 | Preservar formulário e contexto, mostrar falha segura e permitir correção/retorno; não redirecionar automaticamente para a página global. |

Não existe endpoint backend `/404`; esta é uma rota fallback do roteador frontend. Se não houver histórico útil no navegador, a ação para suites continua disponível.

## Referência visual pendente de revisão

- **Figma:** esta especificação foi fechada com base em `frontend-screen-spec.md` e no contrato de backend. Os detalhes visuais dos estados devem ser comparados com os slides/frames de Design em uma revisão futura, quando a referência Figma estiver acessível; essa pendência visual não bloqueia a definição funcional atual. **Status (2026-10-16, DS-02):** revisão spec x código concluída em [visual-review.md](./visual-review.md). A comparação com o Figma continua **pendente/bloqueada**: o MCP do Figma exige acesso de edição ao arquivo e a conta não tem. Alternativas: o dono compartilhar o arquivo como editor, ou o usuário exportar os slides em PNG. Divergências puramente visuais encontradas depois serão registradas como proposta, sem aplicação sem decisão do usuário.

## Critérios de revisão

- Cada estado tem gatilho, conteúdo e ação de recuperação claros.
- Estados vazios nunca mascaram erro de carregamento.
- Remoção de step exige confirmação e DELETE bem-sucedido antes de removê-lo da UI.
- SINGLE só avança após a ação explícita de continuação.
- A tela de run não inventa histórico, snapshots ou campos que o backend não retorna.
- Fallback de rota cliente está separado dos 404 de recursos e de operações.
