# Shadow API — resumo para o time

**Atualizado em:** 2026-11-05  
**Objetivo:** compartilhar o contexto, as decisões técnicas e o estado do backlog. O estado atual e as pendências estão em [status.md](./status.md).

## Referência visual

Design é responsável pelo Figma. O desenho inicial para discussão do produto está em [Shadow API — Visão do Produto](https://www.figma.com/slides/an0tdaIt4XYHwe0yh2l86K/Shadow-API-%25E2%2580%2594-Vis%25C3%25A3o-do-Produto?node-id=2-2&t=UqBumrSEFqpKXD8L-0). Considere-o uma referência inicial, não substituto da especificação funcional nem do contrato de API.

## Produto

Shadow API compara respostas de uma suite de chamadas HTTP:

- **DUAL:** executa a mesma suite contra duas bases e compara os bodies.
- **SINGLE:** captura BEFORE, pausa para uma intervenção externa e, mediante ação explícita, captura AFTER e calcula diferenças.

Os resultados são evidências para investigação. Diferença ou igualdade de body não representa, por si só, sucesso de negócio ou equivalência total.

## Decisões de frontend

| Área | Decisão |
|---|---|
| Framework e build | React + TypeScript + Vite, SPA |
| Navegação | React Router |
| UI | `flyer-react` (estilo club flyer, pasta irmã `flyer-stylesheet`) e componentes próprios com as classes do flyer; sem Tailwind |
| API/estado remoto | `fetch` e hooks próprios |
| Testes | Vitest + Testing Library + jsdom (FE-09), sem rede; E2E adiado |

O backlog detalhado está em [frontend-tasks.md](../frontend/frontend-tasks.md). A especificação funcional está em [frontend-screen-spec.md](../design/frontend-screen-spec.md); o contrato da API, em [backend-api.md](../backend/backend-api.md).

O comportamento obrigatório do agente Front-End, incluindo a regra de confirmar todas as dúvidas antes de decidir, está em [frontend-agent-technical-guidelines.md](../frontend/frontend-agent-technical-guidelines.md).

## Entregas do MVP (todas concluídas)

1. Inicializar aplicação, rotas e estrutura visual comum.
2. Implementar a camada de integração com a API.
3. Listar e criar suites.
4. Consultar suites e manter steps.
5. Configurar e iniciar execuções DUAL e SINGLE.
6. Exibir estado das runs, conduzir a continuação explícita de SINGLE e apresentar diffs.
7. Revisar estados de interface, acessibilidade e responsividade.

## Restrições importantes do backend

- Não existe autenticação nem gestão de usuários no contrato atual.
- Não existe listagem/histórico de runs; a run é acessada pelo ID conhecido ou retornado ao iniciar.
- Com o PR #6 do backend, os resultados expõem as duas respostas completas (status, headers, body, latência e bytes), a comparação por parte (`comparison`) e as mudanças de headers. Em DUAL, `before` = A e `after` = B.
- `passed` compara status e body; headers diferentes não reprovam. Não indica sucesso de negócio.
- Deltas são assinados: B − A em DUAL e AFTER − BEFORE em SINGLE.
- SINGLE exige que a pessoa realize a intervenção externa e escolha continuar; não continuar automaticamente.
- Extractors são persistidos, mas ainda não são executados pelo runner.
- Listas podem ser `null`; a interface deve normalizá-las como vazias. Respostas de erro podem não ser JSON.

## Acompanhamento

O histórico de decisões e marcos está em [project-log.md](./project-log.md). Registrar nele mudanças relevantes de decisão, escopo, bloqueios e entregas.

## Próximos alinhamentos

- Definir a próxima etapa de testes (páginas de suites/steps, ConfirmDialog, NewRunPage e E2E).
- Confirmar a correção do CORS no Backend e validar contra a API real.
- Liberar a FE-10 (ajustes da revisão visual). A comparação com o Figma fica como melhoria futura.
- Tratar autenticação, histórico de runs e dados de snapshots como decisões/contratos futuros, não como premissas do MVP.
