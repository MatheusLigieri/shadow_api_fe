# Shadow API — especificação visual: identidade flyer sobre o layout de trabalho (DS-03, revista pela DS-04)

**Data:** 2026-11-16
**Responsável:** Design
**Status:** DS-03 aprovada pelo usuário em 2026-11-16 (D-01 a D-14 e DS-02 D1, D3, D4). **Revista pela DS-04** no mesmo dia, também por decisão do usuário: a SPA volta ao **layout pré-migração** (commit `1b17cf5`: cabeçalho compacto, conteúdo em 72rem, cartões de seção e itens em caixas) e mantém a **identidade e os componentes** do flyer (tokens, Archivo, botões, tarjas, avisos, campos, diálogo). Saem o hero, os lasers, os títulos em cartaz e display, a faixa animada e as densidades de portfólio.

Este documento define **como** as telas da SPA usam a biblioteca flyer (`flyer-react`, CSS em `flyer-stylesheet/flyer/`). O **quê** cada tela mostra continua em [frontend-screen-spec.md](./frontend-screen-spec.md) e [screen-states.md](./screen-states.md). O [contrato](../backend/backend-api.md) prevalece sobre tudo. Nem a migração nem a DS-04 acrescentam dado, rota ou ação.

Fontes do estilo: `D:\repos\flyer-stylesheet\README.md` (seção "Regras do estilo"), `flyer/tokens.css`, `flyer/components.css` e `react/src/components`.

## 1. Regras gerais

1. **Pesos:** use só 300, 400 e 600.
2. **Caixa alta:** sem caixa alta espaçada (nada de `uppercase` + `tracking`), inclusive nos `dt` e rótulos que no layout antigo eram `uppercase`. Os rótulos ficam em caixa normal. "DUAL", "SINGLE", "BEFORE", "AFTER" e "GET" continuam em maiúsculas porque são termos do domínio escritos assim, sem espaçamento extra.
3. **Etiquetas numeradas:** não use ("01", "#02"). A posição do step aparece como texto: "Posição 3".
4. **Fonte mono** (`--font-code`): só em código e identificadores, ou seja, path, IDs (inclusive o fallback "Step xxxxxxxx…"), URLs de base, valores de diff, headers, body e deltas. Nunca em rótulos, botões ou textos de interface.
5. **Laser** (`--color-laser`): só em linha (contorno, sublinhado do link ativo) e no texto de erro. Nunca como fundo. Não indica "Body diferente": diferença não é defeito.
6. **Metáfora:** nenhuma. A interface usa os termos do produto. Não use "Lado A/Lado B", "Em cartaz", "Line-up" nem similares.
7. **Tarja:** texto curto, em caixa normal.
8. **Sem decoração animada:** o app não usa lasers nem faixa (DS-04). Nenhum elemento visual indica estado, progresso ou atualização sem texto.
9. **Azul `--color-accent`:** é cor de superfície (moldura, tarja accent, quadrado da marca). Não use `--color-accent` (#2b2be8) como cor de texto sobre o fundo (cerca de 2,4:1). Para texto e link, use `--color-accent-soft`.
10. **Tokens de erro e sucesso:** não use `--color-error` nem `--color-success` como cor de texto sobre o navy. A estimativa é abaixo de 4,5:1.
11. **Sem eyebrow** em nenhuma tela (o layout antigo tinha; a DS-03 retirou e a DS-04 mantém a retirada).

## 2. Tokens e medidas do app

Os overrides ficam no CSS do próprio app, carregado **depois** do CSS do flyer. A biblioteca não é editada.

### 2.1 Cor

| Token | Padrão flyer | Valor no app | Contraste (WCAG 1.4.11, mínimo 3:1) | Motivo |
|---|---|---|---|---|
| `--color-rule-strong` | `#4a4a86` (cerca de 2,4:1 sobre `paper`, 2,3:1 sobre `paper-2`) | **`#6b6bb0`** | cerca de 4,0:1 sobre `--color-paper` `#0b0b1f`; 3,8:1 sobre `--color-paper-2` `#111128`; 3,7:1 sobre `--color-paper-3` `#15152e` | É a borda dos `.input`, `.btn--quiet` e `.icon-btn`. O limite do campo é a única pista visual de onde digitar. Os campos agora ficam sobre `paper-2` (cartão), por isso vale o 3,8:1. |

Os demais tokens de cor ficam como no flyer. Contrastes de referência, calculados com os tokens padrão (o Front-End confere na validação):

| Par | Contraste aprox. | Uso permitido |
|---|---|---|
| `--color-ink` `#eeeef8` sobre `paper` / `paper-2` | 16:1 / 15:1 | texto principal |
| `--color-muted` `#a9a9cc` sobre `paper` / `paper-2` | 8,5:1 / 8,1:1 | descrição, legenda, dica, rótulo secundário |
| `--color-accent-soft` `#9c9cff` sobre `paper` / `paper-2` | 8:1 / 7,6:1 | link, rótulo `dt`, método |
| `--color-laser` `#ff3b3f` sobre `paper` / `paper-2` | 5,5:1 / 5,2:1 | texto de erro e linha |
| `--color-accent-ink` sobre `--color-accent` | 7,3:1 | tarja accent, "S" da marca |
| `--color-accent` (texto) sobre `ink` (`.btn` principal) | 7,0:1 | botão principal |
| `--color-focus` `#9c9cff` sobre `paper` / sobre `accent` | 7,9:1 / 3,3:1 | anel de foco |
| `--color-accent` como texto sobre `paper` | 2,4:1 | **proibido** |

### 2.2 Medidas do layout (DS-04)

Substituem a tabela de densidade da DS-03 (seções de 56/48/32 px, hero e `Stats` grandes, que saíram). Breakpoint único de layout: **40rem** (equivale ao `sm` do layout antigo). O breakpoint de 60rem continua só para as linhas de step.

| Item | ≤ 40rem | > 40rem |
|---|---|---|
| Largura máxima do contêiner (cabeçalho, `main`, footer) | 72rem | 72rem |
| Padding horizontal do contêiner | 20px | 32px |
| Padding vertical do `main` | 40px | 56px |
| Padding vertical do cabeçalho do app | 20px | 20px |
| Cabeçalho de página → primeiro cartão | 32px | 32px |
| Entre cartões (`.surface`) | 24px | 24px |
| Padding do cartão | 20px | 32px |
| Cabeçalho de seção → conteúdo do cartão | 20px | 20px |
| Entre blocos dentro do cartão | 16px a 24px | 24px |
| Entre itens em caixa (listas) | 12px | 12px |
| h1 da página | `--text-2xl` | `--text-3xl` |
| h2 do cabeçalho de seção | `--text-xl` | `--text-xl` |
| h3 de item (suite, step, diff, StepForm) | `--text-md`, peso 600 | idem |
| h4 de bloco do diff ("O que mudou", "Respostas", DS-07) | `--text-sm`, peso 600, `--color-ink-2` | idem |

## 3. Estrutura comum (AppLayout)

- `<body class="flyer-frame">`: moldura azul de 4px (2px até 45rem). Mantida.
- `SkipLink` como primeiro elemento focável: "Pular para o conteúdo", com `href="#conteudo"`.
- **Cabeçalho do app** (estrutura do layout antigo, com classes e tokens do flyer):
  - `<header>` **não fixo**, com `border-bottom: 1px solid var(--color-rule)`. O conteúdo fica no contêiner de 72rem (seção 2.2), em uma linha com `justify-content: space-between`, alinhado ao centro, gap 24px.
  - À esquerda, a **marca**: `Link` para `/suites` com `aria-label` "Shadow API — início". Contém um quadrado de 36px com a letra "S" (fundo `--color-accent`, texto `--color-accent-ink`, peso 600, raio `--radius-card`, `aria-hidden`) e, ao lado, duas linhas: "Shadow API" (`--text-sm`, peso 600, `--color-ink`) e "Comparação de respostas" (`--text-xs`, `--color-muted`). A marca é `Link`, não `NavLink`, para não duplicar `aria-current` com "Suites" (desvio da FE-11 aceito na DS-04). Foco com o anel global.
  - À direita, `<nav aria-label="Navegação principal">` com o `NavLink` "Suites" (`/suites`), classe `topbar__link`. O `NavLink` aplica `aria-current="page"` e o sublinhado laser aparece no ativo. Alvo de 44px ou mais.
  - Em 360px, marca e "Suites" cabem na mesma linha; se não couberem, quebram linha, sem rolagem horizontal.
  - Não use os componentes `Topbar`/`TopbarLink` do flyer-react, que renderizam `<a>` puro e recarregam a página.
- `<main id="conteudo" tabindex="-1">` no contêiner de 72rem, com o padding vertical da seção 2.2. Cada tela começa pelo **cabeçalho de página** (seção 3.1).
- **Footer:** classe `.footer`, no mesmo contêiner, com "Compare o comportamento das suas APIs, step a step." (`--text-sm`, `--color-muted`).
- **Links de rota:** sempre `Link`/`NavLink` com as classes do flyer (`btn`, `btn btn--quiet`, `link-btn`). Nunca `Button href` do flyer-react.

### 3.1 Cabeçalho de página

Substitui o hero (DS-04). Composição própria do app; não usa `Hero`.

- Bloco com margem inferior de 32px. Sem eyebrow, sem lasers.
- **h1:** fonte de títulos (display) do flyer, peso 300, `--text-3xl` acima de 40rem e `--text-2xl` até 40rem, `overflow-wrap: anywhere` (vale para todos os títulos, inclusive o nome da suite, que é texto do usuário).
- **Descrição:** parágrafo em `--text-md`, `--color-muted`, largura máxima de cerca de 42rem, margem superior 12px.
- **Meta do cabeçalho** (só na run carregada): linha abaixo da descrição, margem superior 16px, `flex-wrap`, gap 8px 16px. Ver 5.4.
- O cabeçalho de página **não tem botões de ação**. As ações ficam no cabeçalho de seção ou no rodapé do cartão.

### 3.2 Cartão de seção (`.surface`)

- `<section>` com classe própria `.surface`: fundo `--color-paper-2`, `border: 1px solid var(--color-rule)`, raio `--radius-card`, padding 20px (≤ 40rem) / 32px (> 40rem). Sem sombra.
- **Cabeçalho de seção:** linha com h2 (`--text-xl`, peso 400) à esquerda e as ações (`Cluster`) à direita; quebra linha em telas estreitas, gap 12px; margem inferior 20px.
- Seção sem h2 visível recebe `aria-label`.
- **Itens em caixa** (suites, steps, diffs, `dl` de metadados, mudanças do diff, linhas do skeleton): fundo `--color-paper`, `border: 1px solid var(--color-rule)`, raio `--radius-card`, padding 12px 16px (16px nos diffs e nos `dl`), separados por 12px. Listas sem marcador.
- **Rodapé do cartão** (quando houver ações de saída): `Cluster` no fim do cartão, margem superior 24px.

## 4. Botões, tarjas e avisos

### 4.1 Botões

| Papel | Classe | Exemplos |
|---|---|---|
| Ação principal da área | `btn` (ink, texto azul) | Nova suite, Criar suite, Adicionar step, Salvar step, Iniciar comparação, Continuar e comparar AFTER, Ir para suites (no 404 e na nova run sem suites) |
| Secundária / navegação | `btn btn--quiet` | Cancelar, Executar suite, Voltar para a suite, Ir para suites, Voltar para suites, Atualizar status, Tentar novamente, Excluir suite (gatilho no cartão, DS-06) |
| Ações de linha | `btn btn--quiet btn--sm` (44px) | Subir, Descer, Editar, Remover, Copiar ID |
| Link de lista | `link-btn` em `Link` | Abrir (lista de suites) |
| **Destrutiva** | `btn btn-danger` (classe do app) | Só a confirmação dentro do diálogo: "Remover step" e "Excluir suite" (DS-06) |

`btn--accent` não é usado (DS-04: só existia no hero).

**`.btn-danger` (D-01):**

- `background: transparent`, `color: var(--color-ink)` e `border: 2px solid var(--color-laser)`. O padding horizontal compensa 1px para manter a largura do `.btn`.
- Hover: `background: var(--color-paper-3)` com a borda ainda laser. Active: `translateY(1px)`, como o `.btn`.
- Foco: o anel global (`2px solid var(--color-focus)`, offset 2px).
- Disabled: opacidade 0,55, `cursor: not-allowed`.
- Altura mínima de 48px, como o `.btn`.
- Contraste: texto ink sobre `paper` cerca de 16:1, sobre `paper-3` cerca de 15:1. Borda laser sobre `paper` cerca de 5,5:1.
- Nunca usar fundo vermelho. O "Remover" das linhas da lista continua `btn--quiet btn--sm`, e o gatilho "Excluir suite" do cartão é `btn--quiet` (DS-06): o estilo destrutivo fica só no botão que confirma.

### 4.2 Tarjas (D-07)

| Dado | Valor | Tarja | Texto exato |
|---|---|---|---|
| `passed` | `true` | `tarja tarja--outline` | Status e body iguais (DS-07) |
| `passed` | `false` | `tarja` (ink, sólida) | Status ou body diferente (DS-07) |
| `passed`, diff sem `comparison` (backend antigo) | `true` / `false` | outline / ink | Body igual / Body diferente |
| `status` | `RUNNING` | `tarja tarja--outline` | Em andamento |
| `status` | `WAITING_USER` | `tarja tarja--accent` | Aguardando intervenção |
| `status` | `COMPLETED` | `tarja` (ink, sólida) | Concluída |
| `status` | `FAILED` | `tarja` (ink, sólida) | Falhou |

O texto da tarja sempre fica visível, e a cor nunca é o único indicador. Nenhuma tarja usa laser ou vermelho. COMPLETED e FAILED têm a mesma tarja ink; o texto as diferencia, e a falha ganha o aviso laser da 4.3 (DS-05).

**Indicadores de comparação (DS-07):** classe própria do app (`.compare-flag`), não é `Tarja`. Três por card (Status, Headers, Body), num `dl` em linha (`flex-wrap`, gap 8px). Cada indicador é um par `dt`/`dd` numa pílula de altura mínima 28px, padding 2px 10px, raio `--radius-card`, `--text-sm`:

| Valor | Texto do `dd` | Glifo (`aria-hidden`, antes do texto) | Estilo |
|---|---|---|---|
| `same` | igual | = | borda 1px `--color-rule-strong`, fundo transparente, texto `--color-ink-2` |
| `diff` | diferente | ≠ | fundo `--color-ink`, texto `--color-paper` (como a tarja ink), peso 600 |
| `unknown` | sem dados | ? | borda 1px **tracejada** `--color-rule-strong`, texto `--color-muted` |

- `dt` (Status, Headers, Body) em peso 600 dentro da pílula, seguido de ":"; o `dd` vem na mesma linha.
- No Status, o `dd` traz os códigos quando os dois lados existem: "igual (200)", "diferente (200 → 500)"; códigos em mono.
- Texto, glifo e estilo (sólido, contorno, tracejado) distinguem os três valores; a cor nunca é a única pista. Sem laser e sem vermelho.
- No índice do topo (5.4), os mesmos indicadores em versão compacta (sem os códigos de status).

### 4.3 Avisos (D-08)

| Tom antigo | Componente | Papel ARIA |
|---|---|---|
| info | `Notice` (tom accent, fio azul) | `role="status"` quando aparece ou muda após uma ação; sem papel quando é estático |
| warning (âmbar, removido) | `Notice tone="ink"` com título curto | sem papel; é conteúdo estático |
| error | `Notice tone="laser"` | `role="alert"` |

**"Tentar novamente" dentro do aviso (DS-04):** em todo erro de carregamento recuperável, o botão "Tentar novamente" (`btn btn--quiet`) fica **dentro** do `Notice` laser, abaixo do texto, alinhado à esquerda. Outras ações de saída do mesmo estado ("Voltar para suites", "Ir para suites") ficam fora do aviso, no rodapé do cartão. O mesmo vale para "Tentar carregar steps novamente" no aviso "Steps indisponíveis" dos resultados.

Mapa por ocorrência:

| Tela | Situação | Tom | Título | Papel |
|---|---|---|---|---|
| Suites | Chegada após excluir a suite (DS-06): "Suite “{nome}” excluída." ou "A suite já tinha sido excluída." | accent | — | status |
| Detalhe da suite | Diálogo "Excluir suite?" com falha, inclusive o `409` (DS-06) | laser | — | alert |
| Nova run | Suite com 0 steps | ink | "Suite sem steps" | nenhum |
| Nova run | Aviso de execução real (repete as bases digitadas) | ink | "Execução real" | **nenhum**. O texto muda a cada tecla e não pode ser região viva. |
| Nova run | Envio pendente (DUAL ou SINGLE) | accent | — | status |
| Nova run / qualquer formulário | Falha ao enviar | laser | — | alert |
| Run | RUNNING | accent | — | status |
| Run | SINGLE em WAITING_USER (instrução) | ink | "Intervenção externa" | nenhum |
| Run | DUAL em WAITING_USER | ink | "Estado não previsto" | nenhum |
| Run | Continuação pendente | accent | — | status |
| Run | Falha ao atualizar, falha ao continuar ou resposta inesperada | laser | — | alert |
| Run | Run em FAILED (DS-05) | laser | "Execução falhou" | alert |
| Resultados | Steps não carregaram (fallback de ID) | ink | "Steps indisponíveis" | nenhum |
| Resultados | Sem entradas de diff (COMPLETED ou FAILED) | accent | — | nenhum |
| Listas | Vazio (suites, steps, seletor de suites) | accent | — | nenhum |
| Telas | Erro de carregamento (com "Tentar novamente" dentro) | laser | — | alert |

As notas dos resultados (FAILED parcial, semântica de `passed`, headers ignorados, body grande, truncamento, `null`) são parágrafos `p.results-note` / `p.diff__note` (`--text-sm`, `--color-muted`), não `Notice` (DS-07).

**Aviso de run FAILED (DS-05):** usa o `Notice` do flyer direto (não o `Message` do app, que envolve o conteúdo num único `<p>` e não comporta o bloco do erro). Conteúdo, em ordem:

- `<p>` "A execução foi interrompida por uma falha. Os resultados abaixo, se houver, são parciais.";
- só se `error` vier como string não vazia: `<p>` "Detalhe técnico informado pelo serviço:" e `pre.run-error.mono` com o texto cru (como texto, nunca HTML), `--text-sm`, margem superior 8px, `white-space: pre-wrap` e `overflow-wrap: anywhere`. Sem fundo próprio nem vermelho: herda o fundo do `Notice`.
- Exceção registrada: a regra "erros 5xx e de rede não expõem URL, stack nem corpo bruto" vale para erros HTTP do cliente. O `error` da run é dado de uma resposta 2xx do contrato e é exibido como veio, inclusive com URL.
- Limitações aceitas: o `role="alert"` também anuncia ao abrir uma run FAILED antiga (não só na transição); o `pre` não tem altura máxima nem rolagem própria, então um erro longo alonga o cartão.

## 5. Telas

Todas as telas: cabeçalho de página (3.1) seguido de um ou mais cartões (3.2). Nenhuma tela tem hero, lasers, faixa ou eyebrow.

### 5.1 Suites — `/suites`

- **Cabeçalho de página:** h1 "Suites"; descrição "Cada suite reúne chamadas relacionadas para comparar o comportamento de uma API.".
- **Formulário "Nova suite"** (quando aberto): cartão próprio **antes** do cartão da lista, com `aria-label` "Nova suite"; campo "Nome da suite" com placeholder "Ex.: Checkout"; botões "Criar suite" (`btn`; "Criando..." enquanto pendente) e "Cancelar" (`btn--quiet`). O foco vai ao campo ao abrir.
- **Cartão da lista:** cabeçalho de seção com h2 "Suas suites" e, à direita, **"Nova suite" (`btn`)**, escondida enquanto o formulário estiver aberto. É a única ocorrência do botão.
  - Lista `<ol>` de itens em caixa (3.2). Cada item em grade `minmax(0,1fr) auto`, alinhado ao centro: h3 com o nome da suite (`--text-md`, peso 600, `overflow-wrap: anywhere`) e `Link` "Abrir" (`link-btn`, `aria-label` "Abrir suite {nome}", alvo de 44px).
- **Aviso de exclusão (DS-06):** ao chegar de uma exclusão no detalhe, `Notice` accent com `role="status"` logo abaixo do cabeçalho da seção "Suas suites", antes do skeleton, do vazio ou da lista: "Suite “{nome}” excluída." ou "A suite já tinha sido excluída.". Sem título e sem botão de fechar; fica até sair da página e não volta ao recarregar. Os itens da lista **não** têm ação de excluir.
- **Vazio (D1):** `Notice` accent "Ainda não há suites. Use “Nova suite” para criar a primeira." **sem** botão próprio. A ação fica só no cabeçalho da seção.
- **Carregando:** skeleton (seção 6), 3 linhas. **Erro:** `Notice` laser com "Tentar novamente" dentro.

### 5.2 Detalhe da suite — `/suites/:suiteId`

- **Cabeçalho de página:**
  - carregada: h1 com o nome da suite (mesmo tamanho dos demais h1, `overflow-wrap: anywhere`) e descrição "Revise as chamadas em ordem e prepare a suite para execução.";
  - carregando: h1 "Suite";
  - suite não encontrada: h1 "Suite não encontrada", e o cartão traz "Voltar para suites" (`btn--quiet`);
  - erro: h1 "Erro ao carregar suite"; no cartão, `Notice` laser com "Tentar novamente" dentro e, no rodapé, "Voltar para suites" (`btn--quiet`).
- **Cartão "Steps"** (`aria-label` "Steps da suite"): cabeçalho de seção com h2 "Steps" e, à direita, nesta ordem, "Executar suite" (`btn--quiet`, `Link` para `/runs/new?suiteId=`) e "Adicionar step" (`btn`, só quando a lista carregou e o formulário está fechado).
- **Linhas de step** (D-13, cada uma em caixa):
  - `<ol>` de itens em caixa (3.2).
  - Acima de 60rem, grade `7rem 6rem minmax(0,1fr) auto` em uma linha: posição, método, path, ações.
  - Até 60rem: linha 1 com posição e método, linha 2 com o path, linha 3 com as ações (`Cluster`, quebra de linha).
  - Posição: texto "Posição {n}" (`--text-sm`, `--color-muted`). É visível, então dispensa o `title` e o `sr-only`.
  - Título h3 (`--text-md`, peso 600): método (`--color-accent-soft`) e path em mono (peso 400, `--color-ink`), com `overflow-wrap: anywhere`.
  - Ações: Subir, Descer, Editar, Remover (`btn--quiet btn--sm`), com os `aria-label` atuais ("Subir step GET /x" etc.).
- **Vazio:** `Notice` accent "Esta suite ainda não tem steps. Use “Adicionar step” para criar o primeiro."
- **Erro dos steps:** `Notice` laser com "Tentar novamente" dentro; o cabeçalho de página com o nome da suite permanece.
- **StepForm** (dentro do cartão, acima da lista):
  - bloco em caixa (fundo `--color-paper`, fio `--color-rule`, raio `--radius-card`, padding 16px / 24px acima de 40rem) com h3 "Novo step" ou "Editar step";
  - grade de 3 colunas `10rem minmax(0,1fr) 8rem` (gap 16px) acima de 40rem, e 1 coluna até 40rem;
  - campos: Método (`select.input`), Path e Posição (`input.input`);
  - "Headers (JSON)" com a dica "JSON em texto, enviado como string." e "Body", ambos `textarea.input` com fonte mono;
  - a nota sobre extractors em `field__hint`;
  - botões "Salvar step" (`btn`) e "Cancelar" (`btn--quiet`).
  - Erros de campo: `field__error` (laser), com `aria-invalid` e `aria-describedby`.
- **Cartão "Excluir suite" (DS-06):** último cartão da tela, depois do cartão "Steps", só com a suite carregada (`aria-labelledby` no h2). Cabeçalho de seção com h2 "Excluir suite" (sem ações à direita); `<p>` "Apaga a suite com os steps, as runs e os resultados. Não tem desfazer."; botão "Excluir suite" (`btn btn--quiet`), abaixo do texto. Sem cor laser no cartão nem no gatilho.
- **Diálogos de remoção de step e de exclusão de suite:** seção 8.

### 5.3 Nova run — `/runs/new`

- **Cabeçalho de página:** h1 "Nova run" e descrição "Escolha o modo de comparação e as bases para executar uma suite.".
- **Cartão "Configuração da execução"** (`aria-label`), único cartão da tela.
- **Seleção de suite** (sem `suiteId` válido): campo "Suite" (`select.input`); skeleton de 1 linha enquanto carrega; erro com "Tentar novamente" dentro do `Notice`; no vazio, `Notice` accent "Ainda não há suites. Crie uma suite antes de iniciar uma run." seguido de "Ir para suites" (`btn`). Suite da URL não encontrada: `Notice` laser acima do seletor.
- **Resumo da suite:** `dl` (seção 7) com "Suite" (nome) e, se carregado, "{n} step(s)" (desvio da FE-11 aceito na DS-04).
- **Modo:** `fieldset.fieldset` com a legenda "Modo" e **dois cartões de rádio lado a lado** acima de 40rem (empilhados até 40rem), gap 12px. Cada cartão é um `label.check` em caixa (fundo `--color-paper`, fio `--color-rule`, raio `--radius-card`, padding 16px), com o rádio, o nome em peso 600 e a descrição atual em `--color-ink-2`. **Selecionado:** borda `--color-accent-soft` e fundo `--color-paper-3`; o rádio marcado também indica a seleção (a cor não é o único indicador). Foco: anel global no cartão quando o rádio tem foco visível. O cartão inteiro é a área clicável (≥ 44px). Não use `Segmented`.
- **Bases:** DUAL em grade `minmax(260px, 1fr)` com "Base A" e "Base B". SINGLE com "Base" e a dica "Mesma base para BEFORE e AFTER.".
- **Avisos:** conforme a tabela 4.3.
- **Ações** (fim do cartão): "Iniciar comparação" (`btn`; "Executando..." enquanto pendente) e "Voltar para a suite" (`btn--quiet`).

### 5.4 Run — `/runs/:runId`

- **Cabeçalho de página com a run carregada:**
  - h1 "Run DUAL" ou "Run SINGLE";
  - descrição "Acompanhe o estado da execução.";
  - **meta do cabeçalho**, logo abaixo da descrição, nesta ordem e quebrando linha em telas estreitas:
    1. tarja de estado (4.2);
    2. bloco do ID: rótulo "ID" (`--text-sm`, peso 600, `--color-accent-soft`), o ID em mono selecionável com `overflow-wrap: anywhere` e o botão "Copiar ID" (`btn--quiet btn--sm`, `aria-label` "Copiar ID da run"), seguido de uma região `aria-live="polite"` que mostra "ID copiado" ou "Não foi possível copiar. Selecione o ID e copie manualmente.".
  - Sem botões de saída no cabeçalho.
- **Cabeçalho de página sem run carregada:** h1 "Run", "Run não encontrada", "Erro ao carregar run" ou "Resposta inesperada", com a descrição de cada estado. O "ID informado" não é exibido (a spec funcional diz "pode"; desvio da FE-11 aceito na DS-04). O cartão traz o `Notice` (com "Tentar novamente" dentro, nos erros recuperáveis) e, no rodapé, "Ir para suites" (`btn--quiet`).
- **Cartão "Estado da execução"** (`aria-label`), único cartão da tela, contém, em ordem:
  1. Cabeçalho de seção com h2 "Detalhes da run" e, à direita, "Atualizar status" (`btn--quiet`; "Atualizando..." enquanto pendente) só em RUNNING (nunca em FAILED).
  2. Metadados em `dl` (seção 7), na ordem: Modo, Estado ("Falhou" em FAILED), Suite (link mono para `/suites/:suite_id`), Criada em, e Base A/Base B (DUAL) ou Base (SINGLE, ocupando as 2 colunas), valores de base em mono.
  3. Avisos e ações por estado (tabela 4.3). "Continuar e comparar AFTER" (`btn`) aparece abaixo do aviso "Intervenção externa" e dos avisos de falha/pendência. Em FAILED, o aviso "Execução falhou" fica aqui, antes dos resultados, e não há ação de estado.
  4. **Resultados** (em COMPLETED e em FAILED, DS-05), dentro do mesmo cartão, separados do bloco anterior por `border-top: 1px solid var(--color-rule)` e 24px de espaço: h2 "Resultados" (`--text-xl`) e:
     Textos, regras e degradação em [frontend-screen-spec.md](./frontend-screen-spec.md) §3.5 (DS-07). Aparência, em ordem:
     - **resumo** em `p.results-summary` (`--text-sm`, `--color-ink-2`): "{n} step(s) · {p} com status e body iguais · {f} com status ou body diferente". Logo abaixo, em `p.results-summary` também, a linha de detalhe por dimensão ("Status diferente em 1 step · Headers diferentes em 2 steps · …"), só com contagens maiores que zero. Sem `Stats`;
     - notas em `p.results-note` (`--text-sm`, `--color-muted`), nesta ordem: FAILED parcial (só em FAILED), semântica de `passed`, headers ignorados (só se houver headers). Sai a nota de correspondência do DUAL;
     - aviso "Steps indisponíveis" (4.3), quando for o caso;
     - **índice** (`nav` com `aria-label` "Índice dos resultados"): `ol` sem marcadores, cada linha com padding 8px 0 e fio inferior `--color-rule` (a última sem fio). Linha em grade `minmax(0,1fr) auto` acima de 40rem; até 40rem, o link numa linha e os indicadores compactos (4.2) na de baixo. O link (`link-btn`, alvo ≥ 44px, `overflow-wrap: anywhere`) tem "Posição {n} · " em `--color-muted`, o método em `--color-accent-soft` e o path em mono. Ativar o link rola até o card (`scroll-margin-top: 16px`) e leva o foco ao h3 do card (`tabindex="-1"`, anel de foco global). Sem filtro;
     - Limitação aceita (FE-15): o h3 focado pelo índice fica cerca de 129 px abaixo do topo da janela (`scroll-padding-top` do flyer somado ao `scroll-margin-top`);
     - **lista de cards** num `ul.diff-list` sem marcadores (gap 12px), ordenada de forma estável por `position` (itens sem step correspondente no fim; frontend-screen-spec §3.5). Cada card é um `li.diff` em caixa (fundo `--color-paper`, fio `--color-rule`, raio `--radius-card`, padding 16px, gap interno 16px):
       - **cabeçalho**: h3 em grade `minmax(0,1fr) auto` (empilha até 40rem) com "Posição {n}" (`--text-sm`, `--color-muted`, em linha própria acima do método e path), método (`--color-accent-soft`) e path em mono `overflow-wrap: anywhere`; ou "Carregando step…" (D3); ou "Step {8 primeiros caracteres}…" em mono com `title` igual ao ID. À direita, a tarja de `passed` (4.2);
       - **indicadores** Status/Headers/Body (4.2);
       - **"O que mudou"** (h4) e **"Respostas"** (h4): seção 7;
       - **deltas** em `dl` simples de 2 colunas acima de 40rem (sem caixas internas): "Δ latência (B − A)" / "Δ bytes (B − A)" no DUAL e "(AFTER − BEFORE)" no SINGLE; valor em mono, `tabular-nums`, com sinal (+, −, 0).
     - Carregando: skeleton de 3 linhas. Erro: `Notice` laser com "Tentar novamente" dentro. Vazio: `Notice` accent, com "A API não retornou entradas de diff para esta run." (COMPLETED) ou "Nenhuma comparação foi registrada antes da falha." (FAILED), sem índice.
  5. **Rodapé do cartão:** "Voltar para a suite" e "Ir para suites" (`btn--quiet`). Em FAILED são as únicas ações: sem "Atualizar status", sem "Continuar" e sem atalho de nova run.
- **Meta de rolagem em 360px:** na run SINGLE em WAITING_USER, o topo do botão "Continuar e comparar AFTER" fica a **até cerca de 960px** do topo da página (medido sem a Archivo, que é o pior caso). A implementação (FE-12) mediu cerca de 998px, aceito pelo usuário.
- **Pares lado a lado (implementação da FE-12, registrada na DS-05):** em **todas** as larguras, inclusive até 40rem, os pares **Modo/Estado** e **Base A/Base B** (DUAL) do `dl` ficam lado a lado (`.meta-grid__half`), mantendo a ordem de leitura. Até 40rem, Suite, Criada em e Base (SINGLE) ocupam a linha inteira; acima de 40rem, Suite e Criada em dividem uma linha e Base (SINGLE) continua na linha inteira (`.meta-grid__wide`).

### 5.5 404

- Sem cabeçalho de página separado: um **cartão** contém o cabeçalho (h1 "Página não encontrada" e a descrição "O endereço informado não corresponde a uma tela disponível.") e a ação "Ir para suites" (`btn`).
- Sem eyebrow e sem status HTTP. "Voltar" é opcional e não é obrigatório.

## 6. Skeleton (D-14)

- Contêiner com `role="status"`, `aria-busy="true"` e um texto `visually-hidden` com o rótulo atual (por exemplo, "Carregando suites...").
- Lista `aria-hidden="true"`. O número de linhas segue o atual: 3 por padrão, 1 no seletor de suites, 2 na suite e na run.
- Cada linha é uma **caixa** (3.2: fundo `--color-paper`, fio `--color-rule`, raio `--radius-card`) com `min-height: 64px`, separadas por 12px, e duas barras `--color-paper-3` alinhadas ao centro, com padding horizontal de 16px: a 1ª com altura 16px e largura 40%, a 2ª com altura 12px e largura 24%, separadas por 8px.
- Pulso: `opacity` de 1 a 0,55, 1,6s, `ease-in-out`, infinito e alternado. O `base.css` do flyer zera a animação com `prefers-reduced-motion`; mesmo assim, desligue explicitamente.
- Sem brilho deslizante.

## 7. Diff, metadados e listas de definição

- **`dl` de metadados** (run e resumo da nova run): grade de **2 colunas acima de 40rem** e 1 coluna até 40rem (salvo os pares lado a lado da run, 5.4), gap 12px. Cada par `dt`/`dd` fica numa caixa (3.2, padding 16px). `dt` em `--text-sm`, peso 600, `--color-accent-soft`, caixa normal, **sem `uppercase`**. `dd` em `--color-ink`, margem superior 4px, `overflow-wrap: anywhere`.
**Rótulos dos lados (DS-07):** "Base A"/"Base B" no DUAL e "BEFORE"/"AFTER" no SINGLE, pelo `mode` da run, **exatamente nessa caixa**, sem `text-transform`. Sai o "before"/"after" minúsculo do DUAL.

- **"O que mudou"** (h4, 2.2). Abaixo dele, até três grupos, cada um com um rótulo `p.diff__group` (`--text-sm`, peso 600, `--color-ink-2`) "Status", "Headers" ou "Body":
  - **Status:** uma linha "Base A **200** → Base B **500**" (códigos em mono, peso 600);
  - **Headers** e **Body:** mesma lista de mudanças. O nome do header ou o path fica em mono `--text-sm`, `--color-accent-soft`. Valor `null` de header aparece como "(ausente)" em itálico `--color-muted`; `null` de body aparece como `null` em mono, com a nota "null pode indicar valor nulo ou chave ausente naquele lado." (`p.diff__note`) uma vez abaixo da lista;
  - **Body em texto** (`$.body`): só a nota "O body em texto (não JSON) é diferente entre os lados. Compare em “Respostas”." (`p.diff__note`), salvo sem respostas disponíveis (spec §3.5);
  - **Sem nenhuma diferença:** "Nenhuma diferença registrada." (`--text-sm`, `--color-muted`).
- **Lista de mudanças** (headers e body):
  - contêiner com `max-height: 20rem`, `overflow: auto`, `tabindex="0"`, `role="region"`, `aria-label` "Mudanças de headers de {método path ou Step id}" / "Mudanças de body de {…}", e foco com o anel global;
  - cada mudança em caixa com fundo `--color-paper-2` (contraste com o diff, que é `--color-paper`), fio `--color-rule`, padding 12px, separadas por 8px;
  - `dl` de 2 colunas acima de 40rem (1 coluna até 40rem) com os rótulos dos lados em `--text-sm`, peso 600, `--color-muted`;
  - valores em mono, `--color-ink`, `overflow-wrap: anywhere`, `white-space: pre-wrap`.
- **"Respostas"** (h4) com o botão "Mostrar respostas"/"Ocultar respostas" (`btn btn--quiet btn--sm`, `aria-expanded`, `aria-controls`) à direita do h4, só nos cards sem nenhuma diferença; nesses cards o conteúdo começa recolhido (`hidden`). Nos demais, sem botão e sempre aberto.
  - **Colunas:** grade de 2 colunas iguais (`minmax(0,1fr) minmax(0,1fr)`, gap 16px) **acima de 60rem**; até 60rem, 1 coluna, com o lado A (ou BEFORE) antes. Sem abas. Cada coluna é uma caixa com fundo `--color-paper-2`, fio `--color-rule`, raio `--radius-card`, padding 12px, gap interno 12px.
  - **Título da coluna:** `p` em peso 600, `--color-ink`, com `id` usado no `aria-labelledby` das regiões da coluna (não é heading, para não chegar a h5).
  - **Status e métricas:** `dl` em linha (`flex-wrap`, gap 4px 16px): "Status" com o código em mono peso 600; "Latência" "{n} ms"; "Tamanho" "{n} bytes"; valores `tabular-nums`. Com `comparison.status = diff`, o código ganha o marcador de diferença (abaixo).
  - **Headers:** `dl` de uma linha por header (nome em mono `--color-accent-soft`, valor em mono `--color-ink`, `overflow-wrap: anywhere`), `max-height: 12rem`, `overflow: auto`, região com `tabindex="0"` e `aria-label` "Headers de {lado} de {método path}". Textos vazios: "Headers não registrados nesta run." / "Nenhum header." (`--text-sm`, `--color-muted`).
  - **Body:** `pre` mono `--text-sm`, fundo `--color-paper`, fio `--color-rule`, padding 12px 0, `max-height: 24rem`, `overflow: auto`, `tabindex="0"`, `role="region"`, `aria-label` "Body de {lado} de {método path}". Cada linha é um bloco com padding 0 12px 0 28px. JSON formatado com 2 espaços; JSON e texto com `white-space: pre-wrap` e `overflow-wrap: anywhere` (só rolagem vertical, nunca horizontal da página). O texto não JSON vem precedido do rótulo "Body em texto (não JSON)" (`--text-sm`, `--color-muted`). Body vazio: "(vazio)".
  - **Marcador de diferença** (linha do body, header de `header_changes`, código de status): fundo `--color-paper-3`, `border-left: 3px solid var(--color-accent-soft)` e o glifo "≠" (`--color-accent-soft`, `aria-hidden`) na margem esquerda de 28px (no header e no status, antes do nome/código). Nunca laser, nunca só cor. No body em texto diferente, o bloco inteiro recebe a borda e o fundo.
  - **Notas da coluna** (`p.diff__note`): "Body grande (mais de 200 KB): exibido sem formatação e sem destaque das diferenças." e "O serviço guarda até 1 MiB do body; o conteúdo exibido pode estar truncado.", acima do `pre`.
  - **Lado `null`:** a coluna mostra só o título e "Resposta não registrada." (`--text-sm`, `--color-muted`). Sem as respostas no diff: no lugar das colunas, "As respostas completas não foram informadas pelo serviço.".
- **Degradação sem `comparison`:** `summary` em `p.diff__summary` (`--text-sm`, `--color-ink-2`, `lang="en"`) com o prefixo "Resumo do serviço:" em português (fora do `lang`).
- **Conteúdo bruto ou JSON não reconhecido:**
  - rótulo em `--text-sm`, `--color-muted`: "Conteúdo não formatado (JSON inválido)." ou "Formato de diff não reconhecido; exibindo JSON.". Sem âmbar.
  - O conteúdo vai num `<pre>` em mono `--text-sm`, fundo `--color-paper-2`, `border-left: 4px solid var(--color-rule-strong)`, padding 12px 16px, `white-space: pre-wrap`, `overflow-wrap: anywhere`, `max-height: 20rem`, `overflow: auto`, `tabindex="0"`, `role="region"` e `aria-label` "Conteúdo bruto do diff".
  - Sempre como texto, nunca como HTML.

## 8. Diálogo de confirmação (D-02)

- Componente próprio do app, com `<dialog>` nativo e as classes `dialog` do flyer: moldura azul e `::backdrop` com `--color-scrim`. Largura máxima de 32rem, `width: calc(100% - 32px)`. Padding do flyer: 40px, e 24px até 45rem.
- **Sem botão X** (sem `.dialog__head`). **Não fecha no clique fora.**
- h2 com classe `dialog__title`, em `--text-2xl`, peso 300, margem `0 0 16px`. Título "Remover step?".
- Corpo em `--color-ink-2`: método (peso 600, `--color-accent-soft`), path em mono e "(posição {n})", seguidos de "Esta ação não tem desfazer.".
- Erro: `Notice` laser com `role="alert"`.
- Ações em `Cluster`, com margem superior de 24px, nesta ordem: "Cancelar" (`btn btn--quiet`) e "Remover step" (`btn btn-danger`).
- **Foco e teclado:**
  - foco inicial em "Cancelar";
  - Esc cancela, exceto durante a remoção pendente, quando é ignorado;
  - Enter não confirma de forma implícita;
  - ao fechar, o foco volta ao gatilho; se o gatilho não existir mais, vai para o h1 da página.
- **Pendente:** "Removendo..." e os dois botões desabilitados.

**Variante "Excluir suite?" (DS-06):** mesmo componente, moldura, foco e teclado.

- Título "Excluir suite?".
- Corpo em `--color-ink-2`, dois parágrafos:
  1. o nome da suite em `<strong>` com `overflow-wrap: anywhere` (classe `break-any`), seguido de " ({n} step)" ou " ({n} steps)" só se os steps carregaram;
  2. "Os steps, as runs (inclusive as aguardando continuação) e os resultados desta suite também serão excluídos. Esta ação não tem desfazer.".
- Ações: "Cancelar" (`btn btn--quiet`) e "Excluir suite" (`btn btn-danger`). Não há campo para digitar o nome.
- Pendente: "Excluindo..." e os dois botões desabilitados (o componente recebe o rótulo pendente por prop, `pendingLabel`, com padrão "Removendo...").
- Erro no corpo: `Notice` laser com `role="alert"`; no `409`, o texto "Esta suite tem uma run em andamento. Aguarde a run terminar e tente de novo. Nada foi excluído.".
- Em sucesso (`204`) ou `404`, o diálogo fecha com a navegação para `/suites`; como o gatilho deixou de existir, o foco vai para o h1 "Suites".
- Limitação aceita (vale para os dois diálogos): quando o pedido falha, o foco fica no `body`, porque o botão focado foi desabilitado durante o envio.

## 9. Fonte

- Archivo pelo Google Fonts, com os eixos `wdth` 62–125 e `wght` 300–900, mas só os pesos 300/400/600 são usados.
- Sem a fonte, o fallback (`system-ui`) não é condensado: os títulos ficam mais largos. Por isso todo h1/h2/h3 mantém quebra de linha (`overflow-wrap: anywhere` no h1 e nos nomes de suite e path; `break-word` nos demais), e as medições de 360px são feitas sem a Archivo.

## 10. Checklist de acessibilidade e responsividade

Validar em **360px** e **1280px** de largura.

**Ambas as larguras**

- [ ] Skip link aparece no primeiro Tab e leva ao `main`.
- [ ] A ordem de Tab segue a leitura: marca, "Suites", cabeçalho de página (Copiar ID, na run), ações do cabeçalho de seção, conteúdo do cartão, rodapé do cartão.
- [ ] Todo controle tem anel de foco visível (`--color-focus`), inclusive a marca, os cartões de modo, as regiões roláveis do diff e os botões dentro do diálogo e dos avisos.
- [ ] Os alvos de toque têm 44px ou mais (`btn--sm`, `link-btn`, `topbar__link`, marca, cartões de modo).
- [ ] As bordas de campo usam o `--color-rule-strong` sobrescrito (≥ 3:1 sobre `paper-2`). Os textos seguem a tabela 2.1, e `--color-accent` não aparece como texto.
- [ ] Hierarquia de títulos: um h1 (cabeçalho de página), h2 nos cartões ("Suas suites", "Steps", "Excluir suite", "Detalhes da run", "Resultados"), h3 nos itens (suites, steps, diffs, título do StepForm), h4 nos blocos do diff ("O que mudou", "Respostas", DS-07). Nenhum nível pulado.
- [ ] Tarjas, estados (inclusive "Concluída" x "Falhou", que têm a mesma cor), "Status e body iguais/Status ou body diferente", os indicadores Status/Headers/Body ("igual", "diferente", "sem dados") e o modo selecionado são legíveis como texto, sem depender de cor.
- [ ] Resultados (DS-07): links do índice levam o foco ao h3 do card; "Mostrar respostas" anuncia `aria-expanded` e mantém o foco; as regiões de mudanças, headers e bodies recebem foco e têm rótulo; linhas destacadas têm o marcador "≠", não só fundo; rótulos dos lados "Base A/Base B" ou "BEFORE/AFTER" sem `uppercase`.
- [ ] O aviso "Execução real" não é região viva. "ID copiado" e a falha de cópia são anunciados.
- [ ] Não há hero, lasers, faixa nem eyebrow em nenhuma tela.
- [ ] O skeleton para com movimento reduzido.
- [ ] Não há caixa alta espaçada (inclusive nos `dt`) nem pesos fora de 300/400/600.

**360px**

- [ ] Sem rolagem horizontal da página. O ID da run, o nome da suite, o path, as bases, o `suite_id` e os valores de diff quebram linha.
- [ ] Cabeçalho do app não fixo; marca e "Suites" sem sobreposição.
- [ ] Contêiner com padding 20px e `main` com 40px vertical; cartões com padding 20px.
- [ ] Na Run, os pares Modo/Estado e Base A/Base B ficam lado a lado (5.4). Na SINGLE em WAITING_USER, "Continuar e comparar AFTER" fica perto de 960px do topo (sem a Archivo; cerca de 998px aceito na FE-12).
- [ ] Na Run FAILED, o `pre.run-error` quebra linha (URLs longas inclusive) sem rolagem horizontal.
- [ ] Resultados (DS-07): colunas de respostas empilhadas (A antes de B); índice com link e indicadores em duas linhas; bodies, headers e valores longos quebram linha sem rolagem horizontal da página; cabeçalho do card empilha h3 e tarja.
- [ ] Linhas de step empilhadas e ações com quebra de linha.
- [ ] StepForm, cartões de modo, bases e `dl` em 1 coluna (salvo os pares da run, 5.4).
- [ ] O diálogo cabe na largura (`calc(100% - 32px)`) e as ações quebram linha.

**1280px**

- [ ] O conteúdo, o cabeçalho e o footer ficam limitados a 72rem, com padding horizontal de 32px.
- [ ] O cabeçalho do app rola com a página (não é fixo).
- [ ] As linhas de step ficam numa única linha de grade.
- [ ] Cartões de modo lado a lado; metadados da run e deltas em 2 colunas.
- [ ] Resultados (DS-07): respostas em 2 colunas lado a lado (acima de 60rem); bodies com rolagem própria até 24rem.

## 11. Fora deste documento

- Histórico de runs, login, `body_hash` e snapshots que não venham no diff continuam fora do MVP. Status code, headers, body, latência e bytes de cada lado passaram a ser exibidos na DS-07, porque o diff os traz. Nenhum componente do flyer (`Case`, `Timeline`, `Contact`, `Panel`, `LinkRow`) é usado para simular dados.
- Componentes do flyer **não usados**: `Hero` e `HERO_LASERS` (DS-04), `Marquee` (DS-04), `Stats` (DS-04), `Contact`, `Case`, `Timeline`, `ListGroup`, `LinkRow`/`LinkRows`, `Panel`, `Quote`, `Tabs`, `Disclosure`, `Segmented`, `Dialog` (substituído pelo diálogo próprio) e `Topbar`/`TopbarLink`/`Button href` (substituídos por composição com o roteador). A classe `btn--accent` também não é usada.
- O `.wrap` do flyer (1360px, gutter 64px) não é usado; o contêiner do app tem 72rem (2.2).

## 12. Histórico de revisões

| Data | Tarefa | Mudança |
|---|---|---|
| 2026-11-16 | DS-03 | Identidade flyer completa: hero curto em todas as telas, lasers, cartaz/display, faixa em `/suites`, seções de 56/48/32 px, `Stats` nos resultados. |
| 2026-11-16 | DS-04 | Volta ao layout pré-migração (`1b17cf5`): cabeçalho compacto com marca "S", conteúdo em 72rem, cabeçalho de página com h1 peso 300 (`--text-3xl`/`--text-2xl`), cartões `.surface` com itens em caixa, "Nova suite" no cabeçalho da seção, ações de saída da run no rodapé do cartão, resultados no mesmo cartão, resumo em uma linha, "Tentar novamente" dentro do aviso, modo em dois cartões. Saem hero, lasers, cartaz/display, faixa, densidades 56/48/32, `.wrap` 1360, `Stats` e `btn--accent`. Aceitos os quatro desvios da FE-11. |
| 2026-12-01 | DS-05 | Estado `FAILED` da run (FE-13): tarja ink "Falhou", aviso laser "Execução falhou" com `role="alert"` e detalhe técnico em `pre.run-error`, resultados parciais com nota e vazio próprio, só ações de saída. Registrados os três detalhes da FE-12: pares Modo/Estado e Base A/Base B lado a lado em todas as larguras, diff como `li.diff` em caixa, resumo em `p.results-summary`. |
| 2026-12-02 | DS-06 | Excluir suite (FE-14): cartão "Excluir suite" no fim do detalhe, com gatilho `btn--quiet`; variante "Excluir suite?" do diálogo com `btn-danger` só no confirmar e mensagem própria no `409`; aviso accent `role="status"` em `/suites` após excluir (ou "A suite já tinha sido excluída." no `404`). |
| 2026-12-02 | DS-07 | Resultados redesenhados: `passed` = status e body iguais (tarjas "Status e body iguais"/"Status ou body diferente"); indicadores Status/Headers/Body (igual/diferente/sem dados, com glifo e estilo, sem depender de cor); índice no topo com âncoras; card com "Posição N", "O que mudou" e "Respostas" em duas colunas (Base A/Base B ou BEFORE/AFTER) acima de 60rem, empilhadas abaixo; destaque de linhas do body e de headers com marcador "≠"; respostas recolhidas só nos cards sem diferença (revoga a D-12 nesse caso); bodies > 200 KB sem formatação; nota de truncamento a partir de 1 MiB; `summary` em inglês e `body_hash` ocultos; sai a nota de correspondência do DUAL e o "before/after" minúsculo. Corrigida a tabela da §4.3, quebrada pelo parágrafo da DS-05. |
