import { render, screen, waitFor } from "@testing-library/react";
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
      await screen.findByRole("heading", { name: "Aguardando intervenção" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Execute a intervenção necessária fora do Shadow API/),
    ).toBeInTheDocument();
    expect(screen.getByText("http://base.test")).toBeInTheDocument();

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

    expect(
      await screen.findByRole("heading", { name: "Concluída" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Body diferente")).toBeInTheDocument();
    expect(screen.getByText("Δ latência (AFTER − BEFORE)")).toBeInTheDocument();
    expect(screen.getByText("−7 ms")).toBeInTheDocument();
    expect(screen.getByText("+3 bytes")).toBeInTheDocument();
    expect(screen.getByText("Anterior")).toBeInTheDocument();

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
    expect(
      screen.getByRole("heading", { name: "Aguardando intervenção" }),
    ).toBeInTheDocument();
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
    expect(screen.getByRole("heading", { name: "Em andamento" })).toBeInTheDocument();
    expect(routes(calls)).toEqual(["GET /runs/r1", "GET /runs/r1"]);
  });

  it("DUAL concluída usa B − A e before/after neutros", async () => {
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
    expect(screen.getByText("before")).toBeInTheDocument();
    expect(screen.getByText("after")).toBeInTheDocument();
    expect(screen.getByText("Step unknown-…")).toBeInTheDocument();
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
