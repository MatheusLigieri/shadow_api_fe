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

## INF-02 — Build Docker com a dependência local `flyer-react`

**Status:** concluída (2026-11-16), aguardando aceite. Na 4ª tentativa, `docker compose --env-file .env.example up -d` subiu o container com a imagem já buildada; smoke OK: `GET /` 200, `GET /suites/1` 200 (fallback SPA), `ps` com `shadow_api_fe-frontend-1` Up em `0.0.0.0:4173->80`, e o CSS servido (`assets/index-*.css`) contém o token do flyer `--color-paper:#0b0b1f`. A porta 4173 precisou ser liberada várias vezes porque o catálogo do flyer-stylesheet (`tools/serve.mjs 4173`), iniciado por outra sessão, voltava a ocupá-la. Histórico: build da imagem OK (duas vezes); container não subiu porque a porta 4173 do host seguia ocupada, mesmo após o Owner encerrar duas vezes o catálogo do flyer-stylesheet; na 3ª tentativa (`up -d`, imagem em cache) outro processo do host respondia em 4173 (`/` 200, `/suites/1` 404, sem fallback de SPA); smoke pendente. Contexto nomeado `flyer-stylesheet` transferido só com os caminhos copiados (~63 kB no total, sem `node_modules` do host); contexto principal 4.19 kB.  
**Depende de:** FE-11 (dependência `file:../flyer-stylesheet/react` e `.npmrc` com `install-links=true`)

**Decisões do usuário (2026-11-16):** `build.additional_contexts` (`flyer-stylesheet`) com estágio que builda o `flyer-react` dentro da imagem; dependência instalada como cópia; `FLYER_STYLESHEET_DIR` opcional (padrão `../flyer-stylesheet`), documentada aqui, sem mudar o `.env.example`; versão do flyer não fixada (só documentada); manter `node:22-alpine`.

**Entregue:** `Dockerfile` com estágios `flyer-react-build`, `build` e nginx; `docker-compose.yml` com `additional_contexts`; README atualizado. `.dockerignore`, `nginx.conf` e `.env.example` sem mudança (o `.dockerignore` não exclui o `.npmrc`).

**Permissão concedida:** P1 versões do Docker/Compose/buildx; P2 editar `Dockerfile` e `docker-compose.yml`; P3 editar `context/infra/`; P4 `config`; P5 `up --build -d --force-recreate`; P6 smoke (curl `/` e `/suites/1`, `ps`, grep do CSS do flyer no container). Sem `down`, remoções ou operações git.

## Pendências / candidatas

Sem tarefa aberta. Candidatas, só com decisão do usuário: tratar CORS (proxy no nginx), CI/CD, healthcheck do container.
