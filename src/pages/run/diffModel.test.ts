import { describe, expect, it } from "vitest";
import type { Diff, Step } from "../../api";
import {
  buildEntries,
  deltaFormula,
  formatDelta,
  parseDiffJson,
  shortId,
  sideLabels,
} from "./diffModel";

function diff(id: string, stepId: string, extra: Partial<Diff> = {}): Diff {
  return {
    id,
    run_id: "run-1",
    step_id: stepId,
    passed: true,
    diff_json: "[]",
    summary: "",
    delta_latency_ms: 0,
    delta_bytes: 0,
    ...extra,
  };
}

function step(id: string, position: number): Step {
  return {
    id,
    suite_id: "suite-1",
    position,
    method: "GET",
    path: `/${id}`,
    headers_json: "{}",
    body_text: "",
    extractors_json: null,
  };
}

describe("parseDiffJson", () => {
  it("trata lista vazia como sem mudanças", () => {
    expect(parseDiffJson("[]")).toEqual({ kind: "empty" });
  });

  it("extrai mudanças com path, before e after serializados", () => {
    const raw = JSON.stringify([
      { path: "$.name", before: "a", after: "b" },
      { path: "$.count", before: 1 },
    ]);
    expect(parseDiffJson(raw)).toEqual({
      kind: "changes",
      changes: [
        { path: "$.name", before: '"a"', after: '"b"' },
        { path: "$.count", before: "1", after: "(ausente)" },
      ],
    });
  });

  it("formata JSON de formato não reconhecido", () => {
    expect(parseDiffJson('{"a":1}')).toEqual({
      kind: "json",
      text: '{\n  "a": 1\n}',
    });
    expect(parseDiffJson('[{"x":1}]').kind).toBe("json");
  });

  it("devolve o texto bruto quando o JSON é inválido", () => {
    expect(parseDiffJson("not json <b>")).toEqual({
      kind: "raw",
      text: "not json <b>",
    });
  });

  it("tolera valores não string", () => {
    expect(parseDiffJson(null)).toEqual({ kind: "raw", text: "" });
    expect(parseDiffJson(undefined)).toEqual({ kind: "raw", text: "" });
  });
});

describe("formatDelta", () => {
  it("preserva o sinal", () => {
    expect(formatDelta(12, "ms")).toBe("+12 ms");
    expect(formatDelta(-5, "bytes")).toBe("−5 bytes");
    expect(formatDelta(0, "ms")).toBe("0 ms");
  });

  it("usa travessão para valores ausentes ou não finitos", () => {
    expect(formatDelta(undefined, "ms")).toBe("—");
    expect(formatDelta("3", "ms")).toBe("—");
    expect(formatDelta(Number.NaN, "ms")).toBe("—");
    expect(formatDelta(Number.POSITIVE_INFINITY, "ms")).toBe("—");
  });
});

describe("rótulos por modo", () => {
  it("usa B − A em DUAL e AFTER − BEFORE em SINGLE", () => {
    expect(deltaFormula("DUAL")).toBe("B − A");
    expect(deltaFormula("SINGLE")).toBe("AFTER − BEFORE");
  });

  it("mantém before/after neutros em DUAL", () => {
    expect(sideLabels("DUAL")).toEqual({ before: "before", after: "after" });
    expect(sideLabels("SINGLE")).toEqual({
      before: "Anterior",
      after: "Posterior",
    });
  });
});

describe("buildEntries", () => {
  it("ordena por position e envia steps sem correspondência para o fim", () => {
    const diffs = [
      diff("d1", "missing-1"),
      diff("d2", "s2"),
      diff("d3", "s1"),
      diff("d4", "missing-2"),
    ];
    const entries = buildEntries(diffs, [step("s1", 1), step("s2", 0)]);

    expect(entries.map((entry) => entry.diff.id)).toEqual([
      "d2",
      "d3",
      "d1",
      "d4",
    ]);
    expect(entries[2].step).toBeNull();
  });

  it("mantém a ordem original sem steps", () => {
    const entries = buildEntries([diff("a", "x"), diff("b", "y")], null);
    expect(entries.map((entry) => entry.diff.id)).toEqual(["a", "b"]);
  });

  it("desempata pela ordem original quando position é igual", () => {
    const entries = buildEntries(
      [diff("a", "s1"), diff("b", "s2")],
      [step("s1", 3), step("s2", 3)],
    );
    expect(entries.map((entry) => entry.diff.id)).toEqual(["a", "b"]);
  });
});

describe("shortId", () => {
  it("encurta IDs longos", () => {
    expect(shortId("123456789")).toBe("12345678…");
    expect(shortId("12345678")).toBe("12345678");
  });
});
