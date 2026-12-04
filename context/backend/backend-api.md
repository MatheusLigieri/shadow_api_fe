# Shadow API - Contexto do Backend

Este documento descreve o contrato backend atual para consulta durante a implementacao de clientes. Ele nao define telas, componentes ou arquitetura de frontend.

## Servico

- Base URL local: `http://localhost:8080`
- Payloads da API: JSON, exceto respostas `204 No Content`.
- IDs: strings UUID.
- Execucao em Docker: API na porta `8080`, Postgres na porta `5432`; as migracoes Goose sao executadas na inicializacao do servico.
- Limite padrao do corpo de resposta capturado pelo runner: `max_body_bytes` (1 MiB por padrao). O campo `bytes` representa os bytes capturados, respeitando esse limite.
- Os requests com body em `POST`/`PUT` precisam enviar `Content-Type: application/json`. Operacoes sem body podem omitir o header.

## Rotas

### Infra

| Metodo | Rota | Sucesso | Observacao |
|---|---|---|---|
| `GET` | `/health` | `200` `{"status":"ok"}` | Liveness; nao consulta o banco. |
| `GET` | `/ready` | `200` `{"status":"ready"}` | Consulta o banco; retorna `503` quando indisponivel. |

### Suites

| Metodo | Rota | Sucesso | Body |
|---|---|---|---|
| `POST` | `/suites` | `201` Suite | `{"name":"Minha suite"}` |
| `GET` | `/suites` | `200` lista de Suite | Sem body. |
| `GET` | `/suites/{id}` | `200` Suite | Sem body; `404` quando nao existe. |
| `DELETE` | `/suites/{id}` | `204` sem body | Apaga a suite com steps, runs, snapshots e diffs; irreversivel. `404` `{"error":"suite not found"}` se nao existe (inclusive na segunda exclusao); `409` `{"error":"suite has a run in progress"}` se alguma run esta `RUNNING` (nada e apagado). Runs da suite apagada passam a responder `404`. Contrato do shadow_api PR #4 (branch `feat/delete-suite`, b05f900), ainda sem merge em `main` em 2026-12-02. |

Suite:

```json
{
  "id": "uuid",
  "name": "Minha suite"
}
```

### Steps

| Metodo | Rota | Sucesso | Body |
|---|---|---|---|
| `POST` | `/suites/{suiteId}/steps` | `201` Step | StepInput |
| `GET` | `/suites/{suiteId}/steps` | `200` lista de Step | Sem body. |
| `PUT` | `/steps/{id}` | `200` Step | StepInput completo. |
| `DELETE` | `/steps/{id}` | `204 No Content` | Sem body. |

StepInput:

```json
{
  "position": 0,
  "method": "GET",
  "path": "/api/items",
  "headers_json": "{\"Accept\":\"application/json\"}",
  "body_text": "",
  "extractors_json": null
}
```

- Metodos aceitos: `GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `HEAD`, `OPTIONS`.
- `headers_json` e `extractors_json` sao strings que contem JSON, nao objetos JSON aninhados.
- `extractors_json` e validado e persistido, mas ainda nao e executado pelo runner.
- O runner executa os steps em ordem crescente de `position`.

### Runs

| Metodo | Rota | Sucesso | Uso |
|---|---|---|---|
| `POST` | `/runs/dual` | `201` Run em `COMPLETED` ou `FAILED` | Executa cada step nas bases A e B e cria snapshots/diff. |
| `POST` | `/runs/single/start` | `201` Run em `WAITING_USER` ou `FAILED` | Executa e salva os snapshots `BEFORE`. |
| `POST` | `/runs/{id}/continue` | `200` Run em `COMPLETED` ou `FAILED` | Executa os snapshots `AFTER` e calcula diffs; nao exige body. `400` se a run nao estiver em `WAITING_USER` (inclui `FAILED`). |
| `GET` | `/runs/{id}` | `200` Run | Consulta estado e configuracao da run; `404` se nao encontrada. |
| `GET` | `/runs/{id}/diffs` | `200` lista de Diff | Consulta comparacoes da run. |

Iniciar uma run DUAL:

```json
{
  "suite_id": "uuid-da-suite",
  "base_a": "https://api-a.example.test",
  "base_b": "https://api-b.example.test"
}
```

Iniciar uma run SINGLE:

```json
{
  "suite_id": "uuid-da-suite",
  "base": "https://api.example.test"
}
```

Run:

```json
{
  "id": "uuid",
  "suite_id": "uuid-da-suite",
  "mode": "DUAL",
  "status": "COMPLETED",
  "base_a": "https://api-a.example.test",
  "base_b": "https://api-b.example.test",
  "created_at": "2026-10-06T12:00:00Z"
}
```

- `mode`: `DUAL` ou `SINGLE`.
- Estados persistidos: `RUNNING`, `WAITING_USER`, `COMPLETED`, `FAILED` (shadow_api PR #2, 2026-11-30).
- `error` (string, opcional): presente apenas em `FAILED`, com o motivo tecnico cru (ex.: `Get "http://mock:9999/product": dial tcp ...: connect: connection refused`). Pode conter a URL do step e erros internos.
- Quando um step falha (base inalcancavel, timeout), a run e gravada como `FAILED` e devolvida com o codigo de sucesso da rota; `500` so ocorre se o status `FAILED` nao puder ser gravado. Se o cliente desconectar durante a execucao, a run tambem fica `FAILED`.
- Diffs dos steps anteriores a falha podem existir; um SINGLE que falhou no BEFORE nao tem diffs.
- DUAL executa sincronamente: o request so retorna depois que os steps acabam. `RUNNING` e um estado intermediario persistido.
- SINGLE requer `POST /runs/{id}/continue` quando a etapa externa entre BEFORE e AFTER estiver concluida.
- `base_a`, `base_b` e `base_single` dependem do modo e podem ser omitidos quando nulos.

### Diffs e snapshots

Diff:

```json
{
  "id": "uuid",
  "run_id": "uuid-da-run",
  "step_id": "uuid-do-step",
  "passed": false,
  "diff_json": "[{\"path\":\"$.price\",\"before\":100,\"after\":120}]",
  "summary": "1 change(s)",
  "delta_latency_ms": 5,
  "delta_bytes": 12
}
```

- DUAL: `delta_latency_ms = B - A` e `delta_bytes = B - A`.
- SINGLE: os deltas sao `AFTER - BEFORE`; valores negativos sao validos.
- `diff_json` e uma string contendo JSON serializado com as mudancas; quando nao ha mudancas, seu valor e `"[]"`.
- `passed` compara os bodies, nao o status HTTP (ver abaixo a mudanca do PR #6).
- O snapshot armazena `status_code`, `body`, `body_hash`, `latency_ms` e `bytes`.

#### Comparacao de status, headers e body (shadow_api PR #6, branch `feat/compare-status-headers`, f9a657b; sem merge em `main` em 2026-12-02)

Cada item de `GET /runs/{id}/diffs` (um por step, na ordem de `position`) passa a trazer:

- `passed`: `true` so quando status **e** body sao iguais. Diferenca so de headers nao reprova.
- `comparison`: `{"status": "same"|"diff"|"unknown", "headers": "same"|"diff"|"unknown", "body": "same"|"diff"}`. `unknown` em runs gravadas antes de os headers serem salvos.
- `header_changes`: `[{"name", "before", "after"}]`, ordenado por nome; `null` = header ausente naquele lado. Headers de `runner.ignore_headers` (padrao `Date`, `Content-Length`; no Docker tambem `X-Mock-Side`) nao entram, mas continuam no objeto `headers` do snapshot.
- `diff_json`: ordenado por `path`. Sintaxe `$.chave`, `[i]`; tamanho de array diferente gera `<array>.length`; chave ausente de um lado vem como `null`; body nao JSON gera uma unica mudanca `$.body` com os dois textos inteiros.
- `summary`: texto em ingles, ex. `status 200 -> 500; 2 change(s); 1 header change(s)`.
- `before` / `after` (podem ser `null`): `{variant, status_code, latency_ms, bytes, body_hash, headers: {Nome: valor} | null, body: JSON ou string}`. **DUAL: `before` = A, `after` = B. SINGLE: `before` = BEFORE, `after` = AFTER** (confirmado pelo Backend). Body truncado em 1 MiB (`max_body_bytes`).
- O diff nao traz `position`, metodo nem path do step: cruzar `step_id` com `GET /suites/{id}/steps`.
- Sem esse merge, `main` devolve `before`/`after` sem `headers`, sem `comparison`/`header_changes`, sem ordenacao, e `passed` so do body.

## Erros e formatos que o cliente deve tolerar

Erro JSON usado pela maioria das falhas de negocio/validacao:

```json
{
  "error": "descricao do erro",
  "timestamp": "2026-10-06T12:00:00Z"
}
```

- Validacao de entrada costuma retornar `400`; suite/run inexistente retorna `404`; banco indisponivel no readiness retorna `503`; falhas internas podem retornar `500`.
- Body em `POST`/`PUT` com Content-Type diferente de JSON retorna `415`.
- Algumas rotas de metodo/path nao suportado ainda respondem `404` ou `405` sem o envelope JSON. Nao assuma que toda resposta de erro tem o mesmo schema.
- Quando listas de suites, steps ou diffs nao tem itens, algumas rotas podem serializar `null` em vez de `[]`. Normalize esse caso como lista vazia ao consumir.

## Limites funcionais conhecidos

- Em `main`, o status HTTP do servico alvo e armazenado, mas nao entra na comparacao; com o PR #6, status e body definem `passed`.
- Extracao de valores entre steps ainda nao existe, apesar do campo `extractors_json`.
- Ignorar paths JSON cobre caminhos de propriedades; nao oferece ainda semantica completa de JSONPath/wildcards.
- Corpos nao JSON sao comparados como texto. SHA256 e armazenado no snapshot, mas nao existe um fluxo distinto para diff binario.
- A especificacao OpenAPI do backend esta em `shadow_api/openapi.yaml`; este guia registra tambem os comportamentos conhecidos que ainda nao estao completamente refletidos naquele contrato.
