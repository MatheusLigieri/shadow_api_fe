# Infra — frontend: Docker, Docker Compose e ambientes

**Responsável:** agente Infra/DevOps (`.claude/agents/infra.md`; antes, conversa “Infra” no Copilot). Esta pasta concentra a documentação de infraestrutura **do frontend**.

## Tarefas

- [infra-tasks.md](./infra-tasks.md) — backlog da Infra (INF-01 concluída).

## Escopo

O projeto é somente frontend; o backend é externo e fora do escopo. Infra cobre apenas o que a SPA precisa:

- Dockerfile multi-stage: build com Node 22 LTS e `npm ci`, servido por Nginx.
- Docker Compose com um único serviço, o frontend.
- URL base da API configurada em build-time por `VITE_API_BASE_URL`.
- Pipeline de build/CI e publicação somente se aprovado.

## Execução local com Docker Compose

Requisitos:

- Docker com BuildKit (padrão no Docker Desktop e no Engine 23+), Docker Compose **v2.17+** (`build.additional_contexts`) e acesso às imagens `node:22-alpine` e `nginx:alpine`.
- O repositório privado `flyer-stylesheet` (`MatheusLigieri/flyer-stylesheet`) clonado **ao lado** deste, como `../flyer-stylesheet`. Outro caminho pode ser informado pela variável opcional `FLYER_STYLESHEET_DIR` (padrão `../flyer-stylesheet`, relativo a este repositório), por exemplo `FLYER_STYLESHEET_DIR=D:/outro/flyer-stylesheet docker compose --env-file .env.example up --build -d`.

### Dependência `flyer-react` no build

A SPA depende de `"flyer-react": "file:../flyer-stylesheet/react"`, instalado como cópia (`install-links=true` no `.npmrc`). O `dist/` do pacote não é versionado, então o Dockerfile o gera dentro da imagem:

1. `flyer-react-build`: recebe o repositório irmão como contexto nomeado `flyer-stylesheet`, copia só `react/package.json`, `react/package-lock.json`, configs, `react/src` e `flyer/` (nunca o `node_modules` do host, que tem binários do Windows), roda `npm ci` e `npm run build`.
2. `build`: coloca `package.json` + `dist/` do pacote em `/flyer-stylesheet/react` (onde o `file:` aponta a partir de `/app`), copia `package.json`, `package-lock.json` e `.npmrc`, roda `npm ci` e `npm run build` da SPA.
3. Nginx serve `/app/dist`.

Nada é escrito na pasta do `flyer-stylesheet`. A versão usada é a da working copy irmã, **sem pin** de commit/tag: builds podem mudar conforme o estado dessa pasta.

Desenvolvimento local fora do Docker: antes do `npm install` da SPA, gere o pacote com `npm ci` e `npm run build` em `../flyer-stylesheet/react`; após mudanças no flyer, rebuild do pacote e novo `npm install` na SPA (é cópia, não symlink).

CI futura (fora de escopo): exigirá checkout dos dois repositórios privados como pastas irmãs (token somente leitura ou deploy key para o `flyer-stylesheet`) e, de preferência, ref fixa; alternativa de longo prazo é publicar o `flyer-react` num registry privado.

Na raiz do repositório, construa e inicie o frontend:

```sh
docker compose --env-file .env.example up --build -d
```

A SPA ficará disponível em [http://localhost:4173](http://localhost:4173). O Nginx encaminha rotas do cliente para `index.html`, permitindo abrir e recarregar diretamente rotas como `/suites/<suiteId>` e `/runs/<runId>`.

Por padrão, a SPA usa `http://localhost:8080` como URL base da API, definida por `VITE_API_BASE_URL` de `.env.example` durante o build. Para configurar outro valor, forneça `VITE_API_BASE_URL` ao Compose (por arquivo `--env-file` ou variável de ambiente) e reconstrua a imagem com `--build`. Como a chamada à API é feita pelo navegador, a URL deve ser acessível a partir do navegador do usuário.

Para encerrar e remover o container:

```sh
docker compose --env-file .env.example down
```

Para reconstruir após mudanças na SPA (também resolve conflito de nome de container existente):

```sh
docker compose --env-file .env.example up --build -d --force-recreate
```

Smoke test: `GET http://localhost:4173` deve responder 200 e `docker compose --env-file .env.example ps` deve mostrar `shadow_api_fe-frontend-1` ativo na porta 4173.

O Compose contém somente o frontend; não inicia API, Postgres ou proxy. CORS não é configurado ou contornado por esta infraestrutura. Se ocorrer um erro real de CORS, comunique o Owner.

## Contexto conhecido da API externa

- Único ambiente documentado: local, `http://localhost:8080`.
- Liveness em `GET /health` e readiness em `GET /ready`.
- Detalhes em [backend-api.md](../backend/backend-api.md).
