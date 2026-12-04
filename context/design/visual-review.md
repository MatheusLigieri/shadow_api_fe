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

**Atualização DS-03 (2026-11-16):** estas tarefas foram absorvidas pela migração para o estilo flyer. FE-P5 e FE-P8 mudaram de solução e FE-P6 deixou de existir; ver a seção “Reavaliação DS-03” ao final. A DS-04 (mesmo dia) devolveu o layout antigo e manteve essas soluções; ver “Reavaliação DS-04”.

## Dúvidas para o usuário (com recomendação)

- **D1 — Duplicidade de “Nova suite”:** recomendo manter só o botão do cabeçalho da seção (ação principal da spec §3.1) e deixar no estado vazio apenas o texto “Ainda não há suites. Use “Nova suite” para criar a primeira.”. Alternativa: manter só o botão do estado vazio quando a lista estiver vazia.
- **D2 — Eyebrow do 404:** recomendo retirar o eyebrow. Alternativa: um texto neutro, como “Navegação”.
- **D3 — Rótulo dos cards durante o carregamento dos steps:** recomendo mostrar “Carregando step…” no título do card até `listSteps` responder, e só então cair no fallback com o ID se não houver correspondência.
- **D4 — Texto do resumo:** recomendo “3 entradas · 2 com body igual · 1 com body diferente”.

## Reavaliação DS-03 — migração para o estilo flyer

**Data:** 2026-11-16. A FE-10 foi absorvida pela migração visual para o flyer (decisão do usuário). A especificação visual está em [flyer-visual-spec.md](./flyer-visual-spec.md). As dúvidas D1, D3 e D4 acima foram decididas pelo usuário conforme recomendado. D2 foi cancelada, porque nenhuma tela tem eyebrow no novo estilo.

### Situação dos achados da DS-02

| ID | Situação no estilo flyer | Como fica |
|---|---|---|
| DS02-01 | Continua (já resolvido) | Título “Página não encontrada” |
| DS02-02 | Continua (já resolvido) | Sem rota `/login` |
| DS02-03 | Continua; decidido (D1) | “Nova suite” só no hero; vazio só com texto |
| DS02-04 | Continua, com outra solução | “Posição N” como texto visível (etiquetas numeradas são proibidas no flyer) |
| DS02-05 | Continua, com outra solução | Contorno laser de 2 px, texto ink, sem preenchimento (o laser nunca é fundo) |
| DS02-06 | Continua | h1 em cartaz no hero, tarja de estado, ID mono e “Copiar ID” |
| DS02-07 | Continua | “Voltar para a suite” nas ações do hero |
| DS02-08 | Continua | Aviso ink “Estado não previsto”, sem ação |
| DS02-09 | Continua | BEFORE/AFTER no SINGLE; before/after no DUAL, sem `uppercase` |
| DS02-10 | Continua; decidido (D3) | “Carregando step…” no título do bloco |
| DS02-11 | Continua; decidido (D4) | Resumo em três números com textos concordantes |
| DS02-12 | **Cai** | Não há eyebrow em nenhuma tela; D2 cancelada |
| DS02-13 | Continua apenas informativo | “Voltar” opcional no 404 |

### Novos achados (leitura do código em 2026-11-16)

| ID | Tela | Observado | Esperado | Sev. | Tipo |
|---|---|---|---|---|---|
| DS03-N1 | Run (metadados e diffs) | Rótulos com `uppercase tracking-wide`; no DUAL, “before/after” aparecem como BEFORE/AFTER, iguais ao SINGLE | Caixa normal, sem transformação; termos exatamente como na spec §3.5 | média | terminologia |
| DS03-N2 | Nova run | O aviso de execução real é região viva (`role="status"`) e muda a cada tecla nas bases | Aviso estático, sem papel ARIA | média | a11y |
| DS03-N3 | Run (diffs) | Áreas roláveis (`max-height` + `overflow: auto`) não recebem foco pelo teclado | `tabindex="0"`, `role="region"`, `aria-label` e foco visível | média | a11y |
| DS03-N4 | Layout | Sem skip link e sem `id` no `main` | `SkipLink` para `#conteudo` | baixa | a11y |
| DS03-N5 | Listas (flyer) | O `Tracklist` do flyer usa h4, o que pula o nível h3 sob um h2 | Compor com h3 | baixa | a11y |
| DS03-N6 | Formulários (flyer) | `--color-rule-strong` (#4a4a86), a borda dos campos, fica em cerca de 2,4:1, abaixo de 3:1 (WCAG 1.4.11) | Override no app para `#6b6bb0` (cerca de 4,0:1 sobre `paper`) | média | contraste |
| DS03-N7 | Layout (flyer) | `Topbar`, `TopbarLink` e `Button href` do flyer-react renderizam `<a>` puro, o que recarrega a SPA | Classes do flyer em `Link`/`NavLink` | média | navegação |

Todos os achados são tratados na migração (FE da migração para o flyer). Nenhum altera o contrato.

## Reavaliação DS-04 — retorno ao layout de trabalho

**Data:** 2026-11-16. Decisão do usuário: a SPA volta ao layout pré-migração (commit `1b17cf5`, lido a partir da cópia extraída pelo Owner) e mantém a identidade e os componentes do flyer. A spec visual foi revista em [flyer-visual-spec.md](./flyer-visual-spec.md) (seções 1 a 12); a implementação é a FE-12, do Front-End.

### O que sai e o que entra

| Sai (DS-03) | Entra (DS-04, do layout antigo com tokens do flyer) |
|---|---|
| Topbar com marca centrada em duas linhas, fixa no desktop | Cabeçalho não fixo com borda `--color-rule`: quadrado "S" accent + "Shadow API"/"Comparação de respostas" à esquerda; "Suites" (`topbar__link`) à direita |
| `.wrap` 1360px, gutter 64px | Contêiner de 72rem, padding 20/32px; `main` com 40/56px vertical |
| Hero curto com lasers; títulos em cartaz e display | Cabeçalho de página: h1 display peso 300, `--text-3xl`/`--text-2xl`, descrição muted até ~42rem |
| Faixa animada em `/suites` | Nada |
| Seções de 56/48/32px com fio | Cartões `.surface` (`paper-2`, fio, `--radius-card`, padding 20/32px) com h2 `--text-xl`; itens em caixas |
| "Nova suite" `btn--accent` no hero | "Nova suite" `btn` no cabeçalho da seção "Suas suites" |
| "Executar suite" no hero | "Executar suite" e "Adicionar step" no cabeçalho da seção "Steps" |
| Tarja, ID e saídas da run nas ações do hero | Tarja + ID na meta do cabeçalho; saídas no rodapé do cartão; resultados no mesmo cartão |
| `Stats` com três números grandes | Resumo em uma linha de texto (D4) |
| "Tentar novamente" ao lado do aviso | "Tentar novamente" dentro do `Notice` |
| Modo em lista de rádios `.check` | Dois cartões de rádio lado a lado acima de 40rem (selecionado: borda `--color-accent-soft`, fundo `--color-paper-3`) |
| Hero do 404 | Cartão com h1, descrição e "Ir para suites" |

### Decisões anteriores

- **Continuam:** DS-02 D1 (vazio só com texto, ação única), D3 ("Carregando step…"), D4 (concordância); DS02-01/02/04/05/06/07/08/09/12; DS-03 D-01 (destrutivo com contorno laser), D-02 (diálogo), D-07 (tarjas), D-08 (avisos), D-11 (sem eyebrow), D-12 (diffs abertos), D-13 (linhas de step, agora em caixas), D-14 (skeleton, agora em caixas); regras de peso, caixa e mono; override `--color-rule-strong: #6b6bb0`; DS03-N1 a N7.
- **Caem:** D-03/D-06 (faixa e seus textos), D-04 (cartaz/display), hero curto em todas as telas, `btn--accent`, densidades de 56/48/32px, `Stats` em `--text-3xl`, itens de checklist sobre faixa, lasers, hero e primeira dobra. D-10 (nada à direita na topbar) é substituído pelo cabeçalho antigo, com "Suites" à direita.

### Desvios da FE-11 aceitos

| Desvio | Situação |
|---|---|
| Marca com `Link` em vez de `NavLink` | Aceito: evita `aria-current` duplicado com "Suites" (spec §3) |
| `dl` no resumo da suite na nova run | Aceito (spec §5.3) |
| "ID informado" omitido nos estados sem run | Aceito: a spec funcional dizia "pode" (spec §5.4; frontend-screen-spec §3.4) |
| "Step xxxxxxxx…" em mono no fallback | Aceito: é identificador (spec §1 regra 4, §5.4) |

### Pendência da FE-11 tratada

O "Continuar e comparar AFTER" ficava a cerca de 1226px em 360px. Nova meta: até cerca de 960px, medido sem a Archivo. Se o layout compacto não bastar, os pares Modo/Estado e Base A/Base B do `dl` ficam em duas colunas até 40rem, mantendo a ordem (spec §5.4).

## Reavaliação DS-07 — redesenho dos resultados (2026-12-02)

**Motivo:** o usuário achou a área de resultados confusa: os cards eram iguais e não diziam qual step era qual, as mudanças vinham em ordens diferentes em cada card, os lados apareciam como before/after e havia a nota de correspondência com A/B não confirmada. O contrato novo de `GET /runs/{id}/diffs` (`feat/compare-status-headers`, f9a657b) passou a trazer `comparison`, `header_changes` e as duas respostas comparadas, e confirmou before = A e after = B no DUAL. A especificação nova está em [frontend-screen-spec.md](./frontend-screen-spec.md) §3.5, [screen-states.md](./screen-states.md) §4 e [flyer-visual-spec.md](./flyer-visual-spec.md) §4.2, §5.4 e §7.

### Achados e decisões anteriores afetados

| Item | Situação na DS-07 |
|---|---|
| DS02-09 (rótulos dos lados) | **Superado.** DUAL passa a "Base A"/"Base B" e SINGLE continua "BEFORE"/"AFTER", pelo `mode`. Sai a nota de correspondência não confirmada. |
| DS03-N1 (sem `uppercase` nos rótulos) | Continua: os rótulos novos também não são transformados por CSS. |
| DS02-11 / D4 (resumo "body igual/diferente") | **Superado.** Resumo por `passed` (status e body) e linha de detalhe por dimensão. O formato antigo fica só na degradação sem `comparison`. |
| D-07 (tarjas de `passed`) | Textos mudam para "Status e body iguais"/"Status ou body diferente"; mesmas classes (outline/ink), sem vermelho. |
| D-12 (todos os diffs abertos) | **Revogada em parte:** cards sem nenhuma diferença têm "Respostas" recolhido ("Mostrar respostas"). Os demais continuam abertos. |
| Conformidades "badges Body igual/diferente" e "a tela não mostra status HTTP por base nem bodies por lado" (seção acima) | **Superadas** pelo contrato novo: a regra passa a ser exibir o que o diff traz, exceto `body_hash`. |
| Regra "não expor dados sensíveis" | Exceção registrada: headers e bodies das respostas comparadas aparecem como vieram (decisão D8 do usuário). |
| Pendência da DS-04 (`diff_json` vazio aparece como "JSON inválido") | **Resolvida na spec:** `""`, `"[]"` ou nulo = sem mudanças de body. |
| Tabela da §4.3 do flyer-visual-spec quebrada pelo parágrafo da DS-05 | **Corrigida** na DS-07. |

### Limitações conhecidas

- `null` nas mudanças de body não distingue valor nulo de chave ausente (contrato); a UI só avisa com uma nota.
- O destaque de linhas depende de o front resolver o `path`; paths não resolvidos ficam só na lista "O que mudou".
- A comparação com o Figma continua pendente (sem acesso de edição).
- Ordem (FE-15): o front ordena de forma estável por `position`, com os itens sem step correspondente no fim, para suportar também o backend do `main`, que não ordena os diffs.
- Limitações aceitas da FE-15: sem `comparison`, o indicador Status fica "sem dados" mesmo com os dois `status_code` presentes; o foco do link do índice cai no h3 cerca de 129 px abaixo do topo (`scroll-padding-top` do flyer + `scroll-margin-top`).
