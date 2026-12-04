import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { Run } from "../api";
import { deferred, json, mockFetch, text } from "../test/fetchMock";
import { RunPage } from "./RunPage";

function run(extra: Partial<Run> = {}): Run {
  return {
    id: "r1",
    suite_id: "s1",
    mode: "SINGLE",
    status: "WAITING_USER",
    base_single: "http://base.test",
    created_at: "2026-10-16T12:00:00Z",
    ...extra,
  };
}

const steps = [
  {
    id: "st1",
    suite_id: "s1",
    position: 0,
    method: "GET",
    path: "/items",
    headers_json: "{}",
    body_text: "",
    extractors_json: null,
  },
];

function renderRun(id = "r1") {
  return render(
    <MemoryRouter initialEntries={[`/runs/${id}`]}>
      <Routes>
        <Route element={<RunPage />} path="/runs/:runId" />
      </Routes>
    </MemoryRouter>,
  );
}

function routes(calls: { method: string; path: string }[]) {
  return calls.map((call) => `${call.method} ${call.path}`);
}

describe("RunPage — SINGLE", () => {
  it("aguarda a intervenção e só continua por ação explícita", async () => {
    const user = userEvent.setup();
    const { calls, on } = mockFetch({ "GET /runs/r1": json(200, run()) });
    renderRun();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Run SINGLE" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Aguardando intervenção")).not.toHaveLength(0);
    expect(
      screen.getByText(/Execute a intervenção necessária fora do Shadow API/),
    ).toBeInTheDocument();
    expect(screen.getByText("http://base.test")).toBeInTheDocument();
    expect(screen.getByText("r1")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Voltar para a suite" }),
    ).toHaveAttribute("href", "/suites/s1");

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(routes(calls)).toEqual(["GET /runs/r1"]);

    on("POST /runs/r1/continue", json(200, run({ status: "COMPLETED" })));
    on(
      "GET /runs/r1/diffs",
      json(200, [
        {
          id: "d1",
          run_id: "r1",
          step_id: "st1",
          passed: false,
          diff_json: '[{"path":"$.a","before":1,"after":2}]',
          summary: "1 diferença",
          delta_latency_ms: -7,
          delta_bytes: 3,
        },
      ]),
    );
    on("GET /suites/s1/steps", json(200, steps));

    await user.click(
      screen.getByRole("button", { name: "Continuar e comparar AFTER" }),
    );

    expect(await screen.findAllByText("Concluída")).not.toHaveLength(0);
    expect(await screen.findByText("Body diferente")).toBeInTheDocument();
    expect(screen.getByText("Δ latência (AFTER − BEFORE)")).toBeInTheDocument();
    expect(screen.getByText("−7 ms")).toBeInTheDocument();
    expect(screen.getByText("+3 bytes")).toBeInTheDocument();
    expect(screen.getByText("BEFORE")).toBeInTheDocument();
    expect(screen.getByText("AFTER")).toBeInTheDocument();
    expect(screen.getByText(/1 com body diferente/)).toBeInTheDocument();

    const continueCall = calls.find((call) => call.path === "/runs/r1/continue");
    expect(continueCall?.method).toBe("POST");
    expect(continueCall?.body).toBeUndefined();
  });

  it("mantém WAITING_USER após falha ao continuar e permite nova tentativa", async () => {
    const user = userEvent.setup();
    const { calls, on } = mockFetch({
      "GET /runs/r1": json(200, run()),
      "POST /runs/r1/continue": text(500, "panic: stack trace at /srv/app"),
    });
    renderRun();

    const button = await screen.findByRole("button", {
      name: "Continuar e comparar AFTER",
    });
    await user.click(button);

    expect(
      await screen.findByText(/A run continua aguardando intervenção/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/stack trace/)).not.toBeInTheDocument();
    expect(screen.getAllByText("Aguardando intervenção")).not.toHaveLength(0);
    expect(button).toBeEnabled();

    on("POST /runs/r1/continue", json(200, run({ status: "COMPLETED" })));
    on("GET /runs/r1/diffs", text(200, "null"));
    on("GET /suites/s1/steps", text(200, "null"));
    await user.click(button);

    expect(
      await screen.findByText("A API não retornou entradas de diff para esta run."),
    ).toBeInTheDocument();
    expect(
      routes(calls).filter((route) => route === "POST /runs/r1/continue"),
    ).toHaveLength(2);
  });

  it("mantém WAITING_USER quando a continuação não retorna COMPLETED", async () => {
    const user = userEvent.setup();
    mockFetch({
      "GET /runs/r1": json(200, run()),
      "POST /runs/r1/continue": json(200, run({ status: "WAITING_USER" })),
    });
    renderRun();

    await user.click(
      await screen.findByRole("button", { name: "Continuar e comparar AFTER" }),
    );
    expect(
      await screen.findByText(/O estado WAITING_USER foi mantido/),
    ).toBeInTheDocument();
  });

  it("desabilita o botão durante a continuação", async () => {
    const user = userEvent.setup();
    const pending = deferred<Response>();
    const { calls } = mockFetch({
      "GET /runs/r1": json(200, run()),
      "POST /runs/r1/continue": () => pending.promise,
    });
    renderRun();

    await user.click(
      await screen.findByRole("button", { name: "Continuar e comparar AFTER" }),
    );
    const busy = screen.getByRole("button", { name: "Continuando..." });
    expect(busy).toBeDisabled();
    await user.click(busy);
    expect(
      routes(calls).filter((route) => route === "POST /runs/r1/continue"),
    ).toHaveLength(1);
    pending.resolve(json(200, run({ status: "WAITING_USER" })));
    await screen.findByText(/O estado WAITING_USER foi mantido/);
  });
});

describe("RunPage — FAILED", () => {
  const failure =
    'Get "http://b.test/items": dial tcp 127.0.0.1:9: connect: connection refused';

  it("mostra a falha com o detalhe técnico e os diffs parciais", async () => {
    const { calls } = mockFetch({
      "GET /runs/r1": json(
        200,
        run({
          mode: "DUAL",
          status: "FAILED",
          base_a: "http://a.test",
          base_b: "http://b.test",
          error: failure,
        }),
      ),
      "GET /runs/r1/diffs": json(200, [
        {
          id: "d1",
          run_id: "r1",
          step_id: "st1",
          passed: true,
          diff_json: "[]",
          summary: "",
          delta_latency_ms: 1,
          delta_bytes: 0,
        },
      ]),
      "GET /suites/s1/steps": json(200, steps),
    });
    renderRun();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Run DUAL" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Falhou")).toHaveLength(2);
    expect(screen.getByRole("alert")).toHaveTextContent("Execução falhou");
    expect(
      screen.getByText(/A execução foi interrompida por uma falha/),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Detalhe técnico informado pelo serviço:"),
    ).toBeInTheDocument();
    expect(screen.getByText(failure)).toBeInTheDocument();
    expect(await screen.findByText("Body igual")).toBeInTheDocument();
    expect(
      screen.getByText(/A execução falhou antes de concluir todos os steps/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Atualizar status" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Continuar e comparar AFTER" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Voltar para a suite" }),
    ).toHaveAttribute("href", "/suites/s1");
    expect(screen.getByRole("link", { name: "Ir para suites" })).toBeInTheDocument();
    expect(routes(calls)).toEqual(
      expect.arrayContaining([
        "GET /runs/r1",
        "GET /runs/r1/diffs",
        "GET /suites/s1/steps",
      ]),
    );
  });

  it("sem error mostra só a frase genérica e o vazio de falha", async () => {
    mockFetch({
      "GET /runs/r1": json(200, run({ status: "FAILED" })),
      "GET /runs/r1/diffs": text(200, "null"),
      "GET /suites/s1/steps": json(200, steps),
    });
    renderRun();

    expect(
      await screen.findByText("Nenhuma comparação foi registrada antes da falha."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/A execução foi interrompida por uma falha/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Detalhe técnico informado pelo serviço:"),
    ).not.toBeInTheDocument();
  });

  it("trata error não string como ausente", async () => {
    mockFetch({
      "GET /runs/r1": json(200, { ...run({ status: "FAILED" }), error: 42 }),
      "GET /runs/r1/diffs": text(200, "null"),
      "GET /suites/s1/steps": json(200, steps),
    });
    renderRun();

    expect(await screen.findAllByText("Falhou")).not.toHaveLength(0);
    expect(
      screen.queryByText("Detalhe técnico informado pelo serviço:"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("42")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Resposta inesperada" }),
    ).not.toBeInTheDocument();
  });

  it("continuação que termina em FAILED mostra a falha", async () => {
    const user = userEvent.setup();
    const { on } = mockFetch({ "GET /runs/r1": json(200, run()) });
    renderRun();

    on("POST /runs/r1/continue", json(200, run({ status: "FAILED", error: failure })));
    on("GET /runs/r1/diffs", json(200, []));
    on("GET /suites/s1/steps", json(200, steps));
    await user.click(
      await screen.findByRole("button", { name: "Continuar e comparar AFTER" }),
    );

    expect(await screen.findByText(failure)).toBeInTheDocument();
    expect(screen.getAllByText("Falhou")).not.toHaveLength(0);
    expect(
      await screen.findByText("Nenhuma comparação foi registrada antes da falha."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Continuar e comparar AFTER" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/O estado WAITING_USER foi mantido/),
    ).not.toBeInTheDocument();
  });

  it("atualizar uma run RUNNING que falhou mostra FAILED", async () => {
    const user = userEvent.setup();
    const { on } = mockFetch({
      "GET /runs/r1": json(200, run({ mode: "DUAL", status: "RUNNING" })),
    });
    renderRun();

    const refresh = await screen.findByRole("button", { name: "Atualizar status" });
    on("GET /runs/r1", json(200, run({ mode: "DUAL", status: "FAILED", error: failure })));
    on("GET /runs/r1/diffs", json(200, []));
    on("GET /suites/s1/steps", json(200, steps));
    await user.click(refresh);

    expect(await screen.findByText(failure)).toBeInTheDocument();
    expect(screen.getAllByText("Falhou")).not.toHaveLength(0);
    expect(
      screen.queryByText(/resposta inesperada/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Atualizar status" }),
    ).not.toBeInTheDocument();
  });
});

describe("RunPage — estados", () => {
  it("mostra run inexistente com retorno para suites", async () => {
    mockFetch({ "GET /runs/nope": text(404, "404 page not found") });
    renderRun("nope");

    expect(
      await screen.findByRole("heading", { name: "Run não encontrada" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para suites" })).toHaveAttribute(
      "href",
      "/suites",
    );
    expect(
      screen.queryByRole("button", { name: "Tentar novamente" }),
    ).not.toBeInTheDocument();
  });

  it("RUNNING só atualiza por botão, sem polling", async () => {
    const user = userEvent.setup();
    const { calls, on } = mockFetch({
      "GET /runs/r1": json(200, run({ mode: "DUAL", status: "RUNNING" })),
    });
    renderRun();

    const refresh = await screen.findByRole("button", { name: "Atualizar status" });
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(routes(calls)).toEqual(["GET /runs/r1"]);

    on("GET /runs/r1", text(503, ""));
    await user.click(refresh);
    expect(
      await screen.findByText(/O último estado conhecido permanece visível/),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Run DUAL" })).toBeInTheDocument();
    expect(screen.getAllByText("Em andamento")).not.toHaveLength(0);
    expect(routes(calls)).toEqual(["GET /runs/r1", "GET /runs/r1"]);
  });

  it("DUAL concluída usa B − A e rótulos Base A/Base B", async () => {
    mockFetch({
      "GET /runs/r1": json(
        200,
        run({
          mode: "DUAL",
          status: "COMPLETED",
          base_a: "http://a.test",
          base_b: "http://b.test",
        }),
      ),
      "GET /runs/r1/diffs": json(200, [
        {
          id: "d1",
          run_id: "r1",
          step_id: "unknown-step-id",
          passed: true,
          diff_json: '[{"path":"$.x","before":"a","after":"b"}]',
          summary: "",
          delta_latency_ms: 12,
          delta_bytes: 0,
        },
      ]),
      "GET /suites/s1/steps": text(500, "boom"),
    });
    renderRun();

    expect(await screen.findByText("Body igual")).toBeInTheDocument();
    expect(screen.getByText("http://a.test")).toBeInTheDocument();
    expect(screen.getByText("Δ latência (B − A)")).toBeInTheDocument();
    expect(screen.getByText("+12 ms")).toBeInTheDocument();
    expect(screen.getByText("0 bytes")).toBeInTheDocument();
    const changes = screen.getByRole("region", { name: /Mudanças de body/ });
    expect(within(changes).getByText("Base A")).toBeInTheDocument();
    expect(within(changes).getByText("Base B")).toBeInTheDocument();
    expect(
      screen.queryByText(/Em DUAL, before\/after são os lados informados/),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("As respostas completas não foram informadas pelo serviço."),
    ).toBeInTheDocument();
    expect(await screen.findAllByText("Step unknown-…")).toHaveLength(2);
    await waitFor(() =>
      expect(
        screen.getByText(/Não foi possível carregar os steps/),
      ).toBeInTheDocument(),
    );
  });

  it("trata resposta incompleta como inesperada", async () => {
    mockFetch({ "GET /runs/r1": json(200, { id: "outra" }) });
    renderRun();
    expect(
      await screen.findByRole("heading", { name: "Resposta inesperada" }),
    ).toBeInTheDocument();
  });
});
