# Protocolo de comunicação entre agentes

Vale para todos os agentes (Design, Front-End, Infra). O Owner é o único canal com o usuário.

**Conversa do Owner:** `agent-host-session://copilotcli/454681cf-e503-4282-9af1-ac9769f692b3` (sessão `copilotcli:/454681cf-e503-4282-9af1-ac9769f692b3`)

## 1. Conclusão de tarefa

Ao terminar (ou ao ficar bloqueado) uma tarefa recebida do Owner, o agente **deve enviar uma mensagem ao Owner** com a ferramenta de envio de mensagens, contendo:

- **Tarefa:** ID/título.
- **Status:** concluída, bloqueada ou parcial.
- **Resultado:** o que foi entregue e critérios de aceite atendidos.
- **Arquivos:** criados/alterados.
- **Validação:** comandos executados e resultado.
- **Dúvidas/decisões pendentes:** ou “nenhuma”.

Não basta responder na própria conversa: a mensagem ao Owner é a notificação oficial.

## 2. Pedido de permissão antes de executar

Antes de qualquer ação com efeito além de leitura de arquivos, o agente **pede permissão ao Owner e aguarda a resposta**. O Owner repassa o pedido ao usuário e devolve a decisão.

Exigem permissão: executar comandos de shell; instalar ou remover dependências; criar, alterar ou apagar arquivos fora da própria pasta de `context/` (incluindo o código da aplicação); iniciar servidores ou processos; acessar rede ou serviços externos; qualquer ação destrutiva ou difícil de reverter.

Formato do pedido: **ação exata** (comando ou arquivos), **motivo**, **impacto/risco** e **alternativa**, se houver.

Regras:

- Sem resposta explícita de aprovação, não executar. Silêncio não é aprovação.
- A aprovação vale apenas para a ação descrita; ações diferentes exigem novo pedido.
- Pedidos relacionados podem ser agrupados em um só, listando cada ação.
- Dúvidas de decisão (escopo, UX, arquitetura) seguem a regra das [diretrizes](../frontend/frontend-agent-technical-guidelines.md): confirmar antes de decidir. Use o mesmo canal.

## 3. Divisão de responsabilidades operacionais

- Docker, Docker Compose (build, `up`, `down`, rebuild e restart) e ambientes locais são da **Infra**. Outros agentes não executam esses comandos, mesmo a pedido de terceiros; o Owner encaminha à Infra.
- Agentes não criam sessões ou chats auxiliares sem autorização do Owner; se precisarem de apoio, pedem ao Owner.

## 4. Execução no Claude (Claude Code)

A estrutura foi levada para o Claude: `CLAUDE.md` (a sessão principal é o Owner), subagentes em `.claude/agents/` (`design`, `frontend`, `infra`) e a skill `.claude/skills/project-owner-orchestration/`. Diferenças em relação às sessões do Copilot:

- Subagentes não conversam com o usuário nem mantêm chat persistente: rodam uma vez e **devolvem o relatório ao Owner** (substitui o envio de mensagem à sessão do Owner).
- Cada tarefa tem duas fases: **plano** (somente leitura; plano, dúvidas, permissões) e **execução** (reacionamento com decisões e permissões aprovadas). Valem as mesmas regras de permissão das seções 1–3.
- As sessões do Copilot listadas no topo ficam como histórico; o `context/` continua sendo a memória compartilhada.

## 5. Limite técnico

Este protocolo é uma regra de processo e depende de cada agente cumpri-la. Os avisos de aprovação nativos da ferramenta (por exemplo, confirmação de comandos) são exibidos diretamente ao usuário e **não passam pelo Owner**; o Owner não os intercepta.
