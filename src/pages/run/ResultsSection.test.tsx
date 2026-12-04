import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Diff, Run } from "../../api";
import { json, mockFetch } from "../../test/fetchMock";
import { ResultsSection } from "./ResultsSection";

function run(extra: Partial<Run> = {}): Run {
  return {
    id: "r1",
    suite_id: "s1",
    mode: "DUAL",
    status: "COMPLETED",
    base_a: "http://a.test",
    base_b: "http://b.test",
    created_at: "2026-12-02T12:00:00Z",
    ...extra,
  };
}

const steps = [
  { id: "st1", suite_id: "s1", position: 1, method: "GET", path: "/items", headers_json: "{}", body_text: "", extractors_json: null },
  { id: "st2", suite_id: "s1", position: 2, method: "POST", path: "/orders", headers_json: "{}", body_text: "", extractors_json: null },
];

function diff(extra: Partial<Diff> = {}): Diff {
  return {
    id: "d1",
    run_id: "r1",
    step_id: "st1",
    passed: true,
    diff_json: "[]",
    summary: "no changes",
    delta_latency_ms: 0,
    delta_bytes: 0,
    comparison: { status: "same", headers: "same", body: "same" },
    header_changes: [],
    before: { variant: "A", status_code: 200, latency_ms: 10, bytes: 7, headers: { "Content-Type": "application/json" }, body: { a: 1 } },
    after: { variant: "B", status_code: 200, latency_ms: 12, bytes: 7, headers: { "Content-Type": "application/json" }, body: { a: 1 } },
    ...extra,
  };
}

const changedDiff = diff({
  passed: false,
  diff_json: JSON.stringify([
    { path: "$.a", before: 1, after: 2 },
    { path: "$.gone", before: "x", after: null },
  ]),
  summary: "status 200 -> 500; 2 change(s); 1 header change(s)",
  comparison: { status: "diff", headers: "diff", body: "diff" },
  header_changes: [{ name: "X-Trace", before: "abc", after: null }],
  before: { status_code: 200, latency_ms: 10, bytes: 30, headers: { "X-Trace": "abc", Date: "d1" }, body: { a: 1, gone: "x" } },
  after: { status_code: 500, latency_ms: 25, bytes: 9, headers: { Date: "d2" }, body: { a: 2 } },
});

function renderResults(diffs: unknown, runExtra: Partial<Run> = {}) {
  mockFetch({
    "GET /runs/r1/diffs": json(200, diffs),
    "GET /suites/s1/steps": json(200, steps),
  });
  return render(<ResultsSection run={run(runExtra)} />);
}

describe("ResultsSection — comparação de status, headers e body", () => {
  it("mostra resumo, índice, o que mudou e as respostas lado a lado", async () => {
    renderResults([changedDiff, diff({ id: "d2", step_id: "st2" })]);

    expect(
      await screen.findByText("2 steps · 1 com status e body iguais · 1 com status ou body diferente"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Status diferente em 1 step · Headers diferentes em 1 step · Body diferente em 1 step"),
    ).toBeInTheDocument();
    expect(screen.getByText(/Alguns headers \(como Date e Content-Length\)/)).toBeInTheDocument();

    const index = screen.getByRole("navigation", { name: "Índice dos resultados" });
    expect(within(index).getAllByRole("listitem")).toHaveLength(2);
    expect(await within(index).findByRole("link", { name: /Posição 1 · GET \/items/ })).toHaveAttribute("href", "#diff-d1");

    const card = screen.getByRole("heading", { level: 3, name: /Posição 1 GET \/items/ }).closest("li")!;
    const scope = within(card);
    expect(scope.getByText("Status ou body diferente")).toBeInTheDocument();
    expect(card.querySelector(".compare-flag--diff dd")).toHaveTextContent("diferente (200 → 500)");
    expect(scope.getByRole("heading", { level: 4, name: "O que mudou" })).toBeInTheDocument();

    const headerChanges = scope.getByRole("region", { name: "Mudanças de headers de GET /items" });
    expect(within(headerChanges).getByText("X-Trace")).toBeInTheDocument();
    expect(within(headerChanges).getByText("(ausente)")).toBeInTheDocument();

    const bodyChanges = scope.getByRole("region", { name: "Mudanças de body de GET /items" });
    expect(within(bodyChanges).getByText("$.gone")).toBeInTheDocument();
    expect(scope.getByText("null pode indicar valor nulo ou chave ausente naquele lado.")).toBeInTheDocument();

    expect(scope.queryByRole("button", { name: /respostas/ })).not.toBeInTheDocument();
    const columnA = scope.getByRole("region", { name: "Base A" });
    expect(within(columnA).getByText("200")).toBeInTheDocument();
    expect(within(columnA).getByText("10 ms")).toBeInTheDocument();
    const headersB = scope.getByRole("region", { name: "Headers de Base B de GET /items" });
    expect(within(headersB).getByText("X-Trace")).toBeInTheDocument();
    expect(within(headersB).getByText("(ausente)")).toBeInTheDocument();

    const bodyA = scope.getByRole("region", { name: "Body de Base A de GET /items" });
    const marks = bodyA.querySelectorAll("mark");
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveTextContent('Diferente: ≠ "a": 1,≠ "gone": "x"');
  });

  it("recolhe as respostas de cards sem diferença", async () => {
    const user = userEvent.setup();
    renderResults([diff()]);

    const button = await screen.findByRole("button", { name: "Mostrar respostas" });
    expect(screen.getByText("Nenhuma diferença registrada.")).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("region", { name: "Base A" })).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(button).toHaveTextContent("Ocultar respostas");
    expect(button).toHaveFocus();
    expect(screen.getByRole("region", { name: "Base A" })).toBeInTheDocument();
  });

  it("run antiga: headers não registrados e indicadores sem dados", async () => {
    const user = userEvent.setup();
    renderResults([
      diff({
        comparison: { status: "same", headers: "unknown", body: "same" },
        before: { status_code: 200, headers: null, body: { a: 1 } },
        after: { status_code: 200, headers: null, body: { a: 1 } },
      }),
    ]);

    await user.click(await screen.findByRole("button", { name: "Mostrar respostas" }));
    expect(screen.getAllByText("Headers não registrados nesta run.")).toHaveLength(2);
    expect(screen.getAllByText("sem dados").length).toBeGreaterThan(0);
    expect(screen.queryByText(/Alguns headers/)).not.toBeInTheDocument();
  });

  it("lado nulo e body em texto", async () => {
    renderResults(
      [
        diff({
          passed: false,
          comparison: { status: "same", headers: "same", body: "diff" },
          diff_json: JSON.stringify([{ path: "$.body", before: "oi", after: "olá" }]),
          before: { status_code: 200, headers: {}, body: "oi" },
          after: { status_code: 200, headers: {}, body: "olá" },
        }),
        diff({ id: "d2", step_id: "st2", passed: false, comparison: { status: "unknown", headers: "unknown", body: "diff" }, diff_json: '[{"path":"$.x","before":1,"after":2}]', after: null }),
      ],
      { mode: "SINGLE", base_single: "http://x.test" },
    );

    expect(
      await screen.findByText(/O body em texto \(não JSON\) é diferente entre os lados/),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Body em texto (não JSON)")).toHaveLength(2);
    expect(
      screen.getByRole("region", { name: "Body de BEFORE de GET /items" }),
    ).toHaveTextContent("Body diferente: oi");
    expect(screen.getAllByText("Nenhum header.")).toHaveLength(2);
    expect(screen.getByText("Resposta não registrada.")).toBeInTheDocument();
  });

  it("backend sem comparison mantém a semântica antiga", async () => {
    renderResults([
      {
        id: "d1",
        run_id: "r1",
        step_id: "st1",
        passed: false,
        diff_json: '[{"path":"$.a","before":1,"after":2}]',
        summary: "1 change(s)",
        delta_latency_ms: 1,
        delta_bytes: 0,
      },
    ]);

    expect(await screen.findByText("1 entrada · 0 com body igual · 1 com body diferente")).toBeInTheDocument();
    expect(screen.getByText("Body diferente")).toBeInTheDocument();
    expect(screen.getByText("1 change(s)")).toHaveAttribute("lang", "en");
    expect(screen.getByText(/Este serviço não informou a comparação/)).toBeInTheDocument();
    expect(screen.getByText("As respostas completas não foram informadas pelo serviço.")).toBeInTheDocument();
  });

  it("body grande e possivelmente truncado não é formatado", async () => {
    renderResults([
      diff({
        passed: false,
        comparison: { status: "same", headers: "same", body: "diff" },
        diff_json: '[{"path":"$.a","before":1,"after":2}]',
        before: { status_code: 200, headers: {}, bytes: 1048576, body: { a: 1 } },
      }),
    ]);

    expect(await screen.findByText(/Body grande \(mais de 200 KB\)/)).toBeInTheDocument();
    expect(screen.getByText(/pode estar truncado/)).toBeInTheDocument();
    const body = screen.getByRole("region", { name: "Body de Base A de GET /items" });
    expect(body).toHaveTextContent('{"a":1}');
    expect(body.querySelector("mark")).toBeNull();
  });

  it("o link do índice leva o foco ao título do card", async () => {
    const user = userEvent.setup();
    renderResults([changedDiff]);

    const link = await screen.findByRole("link", { name: /Posição 1 · GET \/items/ });
    await user.click(link);
    expect(screen.getByRole("heading", { level: 3 })).toHaveFocus();
  });
});
