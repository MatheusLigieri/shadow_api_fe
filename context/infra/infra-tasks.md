# Infra — tarefas

Escopo: somente frontend (ver [README](./README.md)). Seguir o [protocolo entre agentes](../owner/agent-protocol.md): pedir permissão ao Owner antes de qualquer ação além de leitura e notificar o Owner ao concluir.

## INF-01 — Dockerfile e Docker Compose do frontend

**Status:** concluída e aceita (2026-10-06); rebuilds posteriores em 2026-10-08 (FE-06, FE-07 e FE-08).  
**Prioridade:** P0  
**Depende de:** FE-01 (a aplicação já existe no repositório; confirmar o estado atual antes de começar)

- Criar um Dockerfile multi-stage: build da SPA (Vite) e servidor de arquivos estáticos para servir o resultado.
- Garantir fallback de rotas do cliente para `index.html` (React Router: `/suites/:suiteId`, `/runs/:runId` etc. devem funcionar em acesso direto/recarga).
- Criar `docker-compose.yml` com um serviço: o frontend. Não incluir API nem Postgres.
- Tratar a URL base da API como configuração (valor local `http://localhost:8080`). Como a SPA roda no navegador, definir com o usuário como o valor é injetado (build-time ou runtime) antes de decidir.
- Criar `.dockerignore` e documentar como construir e executar em `context/infra/`.
- Não tratar CORS nem criar proxy (decisão do usuário).

**Aceite:** `docker compose up` constrói e serve a aplicação localmente; rotas do cliente funcionam ao recarregar; a base URL da API é configurável sem editar código-fonte.

**Dúvidas a confirmar com o usuário antes de decidir:** servidor estático (nginx ou outro), porta exposta, momento da injeção da base URL, gerenciador de pacotes/versão do Node.

**Decisões confirmadas pelo usuário (2026-10-06):** servidor estático **nginx**; porta do host **`4173:80`**; base URL da API **em build-time** via `VITE_API_BASE_URL` (padrão `http://localhost:8080`), sem alterar a SPA; build com **npm (`npm ci`) e Node 22 LTS**.

**Permissão concedida:** criar na raiz `Dockerfile`, `docker-compose.yml`, `.dockerignore` e `nginx.conf`; atualizar `context/infra/README.md`; executar somente `docker compose --env-file .env.example config`, `docker compose --env-file .env.example up --build -d`, teste HTTP da rota direta `/suites/<id>` em `localhost:4173` e `docker compose --env-file .env.example down`. Qualquer outra ação exige novo pedido.

**Fora de escopo:** CI/CD, publicação, API/Postgres no Compose, alterações no código da SPA (se necessárias, pedir ao Owner para acionar o Front-End).

## Pendências / candidatas

Sem tarefa aberta. Candidatas, só com decisão do usuário: tratar CORS (proxy no nginx), CI/CD, healthcheck do container.
