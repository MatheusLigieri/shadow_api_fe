# Shadow API — revisão visual e de UX (DS-02)

**Data:** 2026-10-16
**Responsável:** Design
**Escopo:** SPA implementada (FE-01..FE-08) comparada com [frontend-screen-spec.md](./frontend-screen-spec.md), [screen-states.md](./screen-states.md) e o [contrato](../backend/backend-api.md). Foi uma revisão por leitura de código (`src/pages/`, `src/components/`), sem executar o app.

## Figma — pendente (bloqueado)

A comparação com o [Figma](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0) não foi feita. O MCP do Figma exige acesso de edição ao arquivo, e a conta usada não tem esse acesso. Há duas saídas:

1. O dono do arquivo compartilha com a conta como editor (o uso continua só de leitura).
2. O usuário exporta os slides em PNG para uma pasta local, e o Design compara a partir das imagens.

Regra vigente: se o Figma divergir de forma puramente visual (cor, layout, espaçamento) sem conflitar com o contrato, a divergência é registrada aqui como proposta e só é aplicada após decisão do usuário. Login, histórico de runs, snapshots, status HTTP por base e bodies por lado, se aparecerem no Figma, continuam fora do MVP.

## Critérios

Hierarquia e identidade da tela; terminologia (BEFORE/AFTER, A/B, “body igual/diferente”, deltas); semântica de cor (destrutivo, aviso, erro, neutro); estados distintos de carregamento, vazio e erro; acessibilidade visual (rótulos, foco, alvos de 44 px, contraste AA, `reduced-motion`); responsividade em 360 e 1280 px; nenhum dado além do que o contrato expõe.

Severidade: **alta** (viola o contrato ou engana sobre o resultado), **média** (requisito da spec não atendido ou inconsistência relevante), **baixa** (polimento).

## Conformidades verificadas

- Não há polling. “Atualizar status” só aparece em RUNNING, mostra “Atualizando...” durante a consulta e mantém os últimos dados conhecidos se ela falhar.
- O SINGLE continua apenas por ação explícita. Se a continuação falhar, o estado WAITING_USER é preservado e é possível tentar de novo.
- Os deltas têm sinal (+, −, 0) e a fórmula de cada modo (B − A, AFTER − BEFORE).
- Os badges dizem “Body igual/Body diferente”, com uma nota de que não indicam status HTTP.
- O estado vazio nunca mascara erro, em nenhuma tela. O 404 de suite ou de run aparece no contexto da própria tela.
- O diálogo de remoção põe o foco em Cancelar, trata Esc como cancelar e devolve o foco ao gatilho.
- O skeleton respeita `motion-reduce`.
- A tela não mostra snapshots, status HTTP por base, bodies por lado nem histórico.

## Achados

### Transversal / docs de Design

| ID | Tela/estado | Referência | Observado | Esperado | Sev. | Tipo | Destino |
|---|---|---|---|---|---|---|---|
| DS02-01 | 404 | spec §3.7 × screen-states §5 | Os docs de Design se contradiziam no título (“Página não encontrada” × “Não encontramos esta página”). O código usa o texto da spec. | Um único título | baixa | texto | **Resolvido na spec** (screen-states alinhado) |
| DS02-02 | `/login` | spec §1, §3.6 | A spec listava `/login` como rota visual, mas a SPA não tem essa rota. | Decisão do usuário: não implementar; o login fica só no Figma | média | escopo | **Resolvido na spec** |

### Lista de suites — `/suites`

| ID | Tela/estado | Referência | Observado | Esperado | Sev. | Tipo | Destino |
|---|---|---|---|---|---|---|---|
| DS02-03 | Vazio | spec §3.1; `SuitesPage.tsx` | Com a lista vazia, aparecem dois botões “Nova suite” (cabeçalho da seção e estado vazio). | Uma única ação principal | baixa | layout | Tarefa FE proposta FE-P7 (depende da dúvida D1) |

### Detalhe da suite — `/suites/:id`

| ID | Tela/estado | Referência | Observado | Esperado | Sev. | Tipo | Destino |
|---|---|---|---|---|---|---|---|
| DS02-04 | Sucesso (lista) | `SuiteDetailsPage.tsx` (coluna de posição) | A posição aparece só como número, com `title="Posição"`. O leitor de tela anuncia apenas o número. | Rótulo acessível “Posição N” (por exemplo, texto `sr-only`), sem mudar o visual | baixa | a11y | Tarefa FE proposta FE-P8 |
| DS02-05 | Diálogo de remoção | spec §3.2; screen-states §2 | “Remover step” usa o mesmo botão primário (ciano) das ações comuns. | Estilo destrutivo próprio (vermelho/rose, AA, foco visível) | média | semântica de cor | **Spec atualizada**; tarefa FE proposta FE-P5 |

### Nova run — `/runs/new`

Sem divergências. Os campos mudam conforme o modo, o aviso de execução real mostra as bases digitadas e a suite com 0 steps recebe um aviso.

### Run e resultados — `/runs/:id`

| ID | Tela/estado | Referência | Observado | Esperado | Sev. | Tipo | Destino |
|---|---|---|---|---|---|---|---|
| DS02-06 | Run carregada | spec §3.4 (Identidade); `RunPage.tsx` | O h1 é o estado (“Concluída”) e o ID da run não aparece na tela. Sem histórico, fica difícil reencontrar a run. | h1 “Run DUAL”/“Run SINGLE”, estado em badge textual, ID visível e selecionável com “Copiar ID” (estados de copiado e de falha) | média | hierarquia | **Spec atualizada**; tarefa FE proposta FE-P1 |
| DS02-07 | Run carregada | spec §3.4; `RunPage.tsx` | A saída para a suite é só o link com o `suite_id` cru. | Ação “Voltar para a suite”, mantendo “Ir para suites”; sem “Nova run desta suite” | média | navegação | **Spec atualizada**; tarefa FE proposta FE-P2 |
| DS02-08 | DUAL em WAITING_USER | spec §3.4; screen-states §4 | Combinação não prevista no contrato: a tela mostra só os metadados, sem nenhuma explicação. | Mensagem neutra definida na spec, sem “Continuar” e sem diffs | baixa | estado de borda | **Spec atualizada**; tarefa FE proposta FE-P3 |
| DS02-09 | Diffs disponíveis | spec §3.5; `diffModel.ts` (`sideLabels`) | O SINGLE rotula “Anterior/Posterior”, quando o resto da UI usa BEFORE/AFTER. O DUAL mostra `before/after` em minúsculas, sem explicação. | SINGLE com “BEFORE”/“AFTER”; DUAL com before/after e uma nota neutra sobre A/B não confirmado | média | terminologia | **Spec atualizada**; tarefa FE proposta FE-P4 |
| DS02-10 | Diffs disponíveis, steps carregando | `ResultsSection.tsx` / `DiffCard.tsx` | Enquanto `listSteps` está pendente, os cards mostram “Step xxxxxxxx…” e depois trocam para método e path, sem nenhuma indicação de carregamento. | Indicar que o rótulo ainda está carregando | baixa | estado | Tarefa FE proposta FE-P9 (depende da dúvida D3) |
| DS02-11 | Diffs disponíveis | `ResultsSection.tsx` | O resumo diz “N entradas · 2 body igual · 1 body diferente”, com concordância estranha. | Texto com concordância correta | baixa | texto | Tarefa FE proposta FE-P10 (depende da dúvida D4) |

### 404 — fallback

| ID | Tela/estado | Referência | Observado | Esperado | Sev. | Tipo | Destino |
|---|---|---|---|---|---|---|---|
| DS02-12 | Rota desconhecida | spec §3.7 (“não incluir status HTTP”); `NotFoundPage.tsx` | O eyebrow mostra “Erro 404”. | Nenhum status HTTP na mensagem ao usuário | baixa | texto | Tarefa FE proposta FE-P6 (depende da dúvida D2) |
| DS02-13 | Rota desconhecida | spec §3.7 | Não existe ação secundária “Voltar”. | A spec diz “pode”; é opcional | — | info | Nenhuma ação |

## Tarefas propostas para o Front-End

O Owner deve levá-las ao backlog. Nenhuma altera o contrato nem exige dependência nova.

| ID | Sev. | Tarefa | Arquivos prováveis | Base |
|---|---|---|---|---|
| FE-P1 | média | Identidade da run: h1 “Run DUAL”/“Run SINGLE”, badge textual de estado, ID visível e selecionável, botão “Copiar ID” com estados de copiado e de falha | `src/pages/RunPage.tsx` | spec §3.4; screen-states §4 |
| FE-P2 | média | Ação “Voltar para a suite” na tela de run (`/suites/:suite_id`, sem GET extra) | `src/pages/RunPage.tsx` | spec §3.4 |
| FE-P3 | baixa | Mensagem neutra para DUAL em WAITING_USER, sem continuar e sem diffs | `src/pages/RunPage.tsx` | spec §3.4; screen-states §4 |
| FE-P4 | média | Rótulos do diff: BEFORE/AFTER no SINGLE; nota neutra no DUAL | `src/pages/run/diffModel.ts`, `ResultsSection.tsx` | spec §3.5; screen-states §4 |
| FE-P5 | média | Variante destrutiva (vermelho/rose, AA, foco visível) no botão “Remover step” do diálogo | `src/components/ConfirmDialog.tsx`, `Button.tsx` | spec §3.2; screen-states §2 |
| FE-P6 | baixa | Remover o status HTTP do eyebrow do 404 (texto substituto conforme D2) | `src/pages/NotFoundPage.tsx` | spec §3.7 |
| FE-P7 | baixa | Remover a duplicidade de “Nova suite” na lista vazia (conforme D1) | `src/pages/SuitesPage.tsx` | spec §3.1 |
| FE-P8 | baixa | Rótulo acessível “Posição N” na lista de steps, sem mudar o visual | `src/pages/SuiteDetailsPage.tsx` | a11y |
| FE-P9 | baixa | Indicar carregamento do rótulo dos cards enquanto os steps carregam (conforme D3) | `src/pages/run/ResultsSection.tsx`, `DiffCard.tsx` | screen-states §4 |
| FE-P10 | baixa | Concordância do resumo de resultados (conforme D4) | `src/pages/run/ResultsSection.tsx` | texto |

FE-P1 a FE-P5 e FE-P8 já têm decisão ou não exigem decisão de UX. FE-P6, FE-P7, FE-P9 e FE-P10 dependem das dúvidas abaixo.

## Dúvidas para o usuário (com recomendação)

- **D1 — Duplicidade de “Nova suite”:** recomendo manter só o botão do cabeçalho da seção (ação principal da spec §3.1) e deixar no estado vazio apenas o texto “Ainda não há suites. Use “Nova suite” para criar a primeira.”. Alternativa: manter só o botão do estado vazio quando a lista estiver vazia.
- **D2 — Eyebrow do 404:** recomendo retirar o eyebrow. Alternativa: um texto neutro, como “Navegação”.
- **D3 — Rótulo dos cards durante o carregamento dos steps:** recomendo mostrar “Carregando step…” no título do card até `listSteps` responder, e só então cair no fallback com o ID se não houver correspondência.
- **D4 — Texto do resumo:** recomendo “3 entradas · 2 com body igual · 1 com body diferente”.
