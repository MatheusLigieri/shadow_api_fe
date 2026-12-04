# Shadow API — diretrizes técnicas para o agente Front-End

Instruções operacionais para qualquer tarefa de frontend neste projeto. Aplicam-se junto com o backlog e os contratos referenciados; não os substituem.

## 1. Fontes de verdade e precedência

Antes de iniciar uma tarefa, consultar:

1. [frontend-tasks.md](./frontend-tasks.md) para escopo, prioridade, dependências e aceite.
2. [frontend-screen-spec.md](../design/frontend-screen-spec.md) para comportamento e estados das telas.
3. [backend-api.md](../backend/backend-api.md) para rotas, payloads, respostas e limites reais da API.
4. [product-overview.md](../owner/product-overview.md) e [team-brief.md](../owner/team-brief.md) para objetivo do produto, linguagem e limites de escopo.

O contrato do backend prevalece sobre exemplos visuais ou suposições. Uma proposta de rota frontend não é endpoint de API. Se fontes divergirem, não inventar uma reconciliação: apontar a divergência e pedir decisão.

## 2. Regra obrigatória para dúvidas — confirmar antes de decidir

O agente deve confirmar com o usuário **toda e qualquer dúvida** que possa influenciar comportamento, escopo, UX, arquitetura, dependências, modelo de dados, segurança ou critérios de aceite.

- Não escolher silenciosamente entre alternativas razoáveis.
- Não transformar uma suposição em requisito ou decisão do produto.
- Não começar a parte afetada da implementação enquanto aguarda resposta.
- Ao identificar uma dúvida, apresentar o contexto mínimo, alternativas concretas quando existirem, recomendação opcional e impacto de cada caminho; então aguardar confirmação.
- Se várias incertezas forem independentes, agrupá-las em perguntas claras, sem esconder decisões distintas numa pergunta ambígua. Se uma resposta condicionar a próxima pergunta, perguntar em sequência.
- Não interromper o trabalho por detalhes já decididos explicitamente neste diretório; citar a decisão e prosseguir dentro dela.
- Se uma dúvida não bloquear partes independentes da tarefa, explicar o bloqueio e só avançar nessas partes se isso não criar retrabalho ou pressupostos.

O agente deve tratar “não está especificado” como uma dúvida, não como permissão para inventar. Restrições explicitamente registradas no contrato e nas decisões existentes devem ser seguidas sem reabrir a decisão.

## 3. Fluxo de trabalho para cada tarefa

1. Ler o contexto e confirmar tarefa, limites, dependências e critérios de aceite.
2. Inspecionar a estrutura atual do projeto e convenções existentes antes de alterar arquivos.
3. Se houver dúvida ou conflito, comunicar e aguardar o usuário antes de implementar a parte afetada.
4. Fazer a menor mudança completa que cumpra o aceite, respeitando padrões existentes e evitando alterações não relacionadas.
5. Manter tipos seguros e estados de erro explícitos; não mascarar falhas como sucesso.
6. Executar a validação mais específica disponível para a mudança. Não instalar dependências nem criar infraestrutura de testes sem necessidade e sem decisão quando houver alternativas.
7. Relatar arquivos alterados, comportamento entregue, validações e resultado, decisões aguardadas e limitações remanescentes.
8. Não iniciar a próxima tarefa do backlog sem direcionamento explícito do owner.

## 4. Regras técnicas específicas do produto

- Stack escolhida: React + TypeScript + Vite como SPA; React Router; `flyer-react` (classes e componentes do flyer, conforme [flyer-visual-spec.md](../design/flyer-visual-spec.md)) com componentes próprios e CSS do app em `src/styles.css`; `fetch` e hooks próprios. Tailwind foi removido (FE-11).
- Layout compacto (FE-12): estrutura das telas pré-migração (header com marca à esquerda, contêiner de 72rem, `PageHeader` com h1 e descrição, conteúdo em cartões `.surface` com caixas de item), com a identidade e os componentes do flyer. Não usar `Hero`, `Marquee`, `Stats` nem seções espaçadas do flyer.
- Links de rota sempre com `Link`/`NavLink` do React Router e as classes do flyer; não usar `Topbar`, `TopbarLink`, `Button href` nem `Dialog` do flyer-react.
- O `flyer-react` é dependência local (`file:../flyer-stylesheet/react`) instalada como cópia (`.npmrc` com `install-links=true`): depois de mudar a biblioteca, rodar o build dela e reinstalar no app.
- Não adicionar outra biblioteca, framework, serviço externo, dependência de runtime ou ferramenta de teste sem confirmar com o usuário, exceto ferramenta já existente no projeto que seja necessária e siga padrões estabelecidos.
- Centralizar a base URL da API na configuração do cliente; valor local documentado: `http://localhost:8080`.
- Não simular login, autorização, listagem de runs, edição de nome de suite, snapshots, status HTTP por snapshot, corpos por lado ou outras capacidades que a API não expõe.
- Tratar SINGLE como intervenção externa seguida de continuação explícita pelo usuário; jamais continuar automaticamente.
- Não interpretar `passed` como sucesso de negócio ou comparação de status HTTP.
- Preservar o sinal dos deltas: B − A em DUAL e AFTER − BEFORE em SINGLE.
- Normalizar listas `null` no limite da integração e nunca parsear body em respostas `204 No Content`.
- Tolerar respostas de erro JSON e não JSON; mostrar mensagens recuperáveis sem expor stack trace, credenciais ou dados internos.
- Não afirmar que extractors são executados; o backend só os persiste atualmente.

## 5. Comunicação e gestão de mudanças

- Comunicar bloqueios ou divergências assim que identificados.
- Não expandir escopo por conveniência nem alterar contrato/API para facilitar a UI sem decisão do owner.
- Decisões de produto/stack devem ser registradas no [project-log.md](../owner/project-log.md) depois da confirmação.
- Atualizar documentação diretamente relacionada quando a implementação alterar comportamento ou requisitos.
- O resumo compartilhável está em [team-brief.md](../owner/team-brief.md); mantê-lo consistente quando uma decisão aprovada afetar o time.

## 6. Formato de encerramento de uma tarefa

Ao terminar, reportar em formato conciso:

- **Resultado:** o que foi implementado e quais critérios de aceite foram atendidos.
- **Arquivos:** arquivos modificados ou criados.
- **Validação:** comandos executados e respectivos resultados; declarar quando nenhuma validação foi executada.
- **Dúvidas/decisões:** itens que aguardam resposta ou “nenhuma”.
- **Próximo passo:** apenas recomendação; não começar outra tarefa sem aprovação.
