# Shadow API — contexto do projeto

Documentação organizada por responsabilidade. Cada área é mantida pelo seu responsável; mudanças que afetem outra área devem ser comunicadas ao owner.

| Pasta | Responsabilidade | Responsável | Conteúdo |
|---|---|---|---|
| [owner/](./owner/) | Produto, escopo, decisões, coordenação | Agente **Owner** (sessão principal) | **[estado atual e retomada](./owner/status.md)**, [visão do produto](./owner/product-overview.md), [resumo para o time](./owner/team-brief.md), [registro de acontecimentos](./owner/project-log.md), [protocolo entre agentes](./owner/agent-protocol.md) |
| [design/](./design/) | Telas, fluxos, estados e Figma | Agente **Design** (`.claude/agents/design.md`) | [especificação das telas](./design/frontend-screen-spec.md), [estados das telas](./design/screen-states.md), [revisão visual](./design/visual-review.md), [spec visual flyer](./design/flyer-visual-spec.md) |
| [frontend/](./frontend/) | Implementação da SPA | Agente **Front-End** (`.claude/agents/frontend.md`) | [backlog](./frontend/frontend-tasks.md), [diretrizes técnicas](./frontend/frontend-agent-technical-guidelines.md) |
| [backend/](./backend/) | Contrato da API (somente referência) | Externo — fora do escopo do projeto | [contrato da API](./backend/backend-api.md) |
| [infra/](./infra/) | Docker, Docker Compose, ambientes, CI/CD | Agente **Infra** (`.claude/agents/infra.md`) | [escopo e pendências](./infra/README.md), [tarefas](./infra/infra-tasks.md) |

**Nova sessão?** Comece por [owner/status.md](./owner/status.md) (estado, pendências e como retomar). No Claude Code, o [CLAUDE.md](../CLAUDE.md) da raiz é carregado automaticamente.

## Escopo

Este projeto é, inicialmente, **somente frontend**. O backend é um serviço externo: não há agente nem trabalho de backend aqui, e a pasta `backend/` guarda apenas o contrato consumido pela SPA.

## Regras

- O contrato do backend prevalece sobre qualquer requisito visual ou suposição.
- Anotações de coordenação do owner (decisões, log, resumo) ficam em `owner/`, separadas das áreas executoras.
- Cada agente consulta o `context/` completo, mas edita apenas a sua pasta. Alterações em pasta de outro responsável exigem aprovação do owner.
- Decisões relevantes são registradas no [project-log.md](./owner/project-log.md).
- Dúvidas sobre escopo, UX, arquitetura ou dependências são confirmadas com o usuário antes de qualquer decisão.
- Comunicação entre agentes (notificação de conclusão e pedido de permissão ao Owner): [agent-protocol.md](./owner/agent-protocol.md).
