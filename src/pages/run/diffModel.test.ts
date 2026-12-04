import { describe, expect, it } from "vitest";
import type { Diff, Step } from "../../api";
import {
  buildBodyView,
  buildEntries,
  deltaFormula,
  formatDelta,
  headerRows,
  isTextBodyChange,
  isUnchanged,
  jsonLineGroups,
  LARGE_BODY_BYTES,
  mayBeTruncated,
  parseDiffJson,
  resolveComparison,
  shortId,
  sideLabels,
  stepPassed,
  type LineGroup,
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

  it("trata diff_json vazio ou ausente como sem mudanças", () => {
    expect(parseDiffJson(null)).toEqual({ kind: "empty" });
    expect(parseDiffJson(undefined)).toEqual({ kind: "empty" });
    expect(parseDiffJson("")).toEqual({ kind: "empty" });
    expect(parseDiffJson("  ")).toEqual({ kind: "empty" });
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

  it("usa Base A/Base B em DUAL e BEFORE/AFTER em SINGLE", () => {
    expect(sideLabels("DUAL")).toEqual({ before: "Base A", after: "Base B" });
    expect(sideLabels("SINGLE")).toEqual({
      before: "BEFORE",
      after: "AFTER",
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

function marked(groups: LineGroup[]): string[] {
  return groups.flatMap((group) =>
    group.marked ? group.lines.map((line) => line.trim()) : [],
  );
}

describe("resolveComparison e stepPassed", () => {
  it("usa o comparison do backend", () => {
    const item = diff("d", "s", {
      passed: false,
      comparison: { status: "diff", headers: "same", body: "same" },
    });
    expect(resolveComparison(item)).toEqual({
      status: "diff",
      headers: "same",
      body: "same",
    });
    expect(stepPassed(item, resolveComparison(item))).toBe(false);
  });

  it("sem comparison: status e headers sem dados e body pelo passed", () => {
    const item = diff("d", "s", {
      passed: false,
      before: { status_code: 200 },
      after: { status_code: 500 },
    });
    expect(resolveComparison(item)).toEqual({
      status: "unknown",
      headers: "unknown",
      body: "diff",
    });
  });

  it("valores fora do enum viram sem dados", () => {
    const item = diff("d", "s", {
      comparison: { status: "x", headers: null } as never,
    });
    expect(resolveComparison(item)).toEqual({
      status: "unknown",
      headers: "unknown",
      body: "same",
    });
  });

  it("isUnchanged exige partes sem diff, sem header_changes e sem mudanças", () => {
    const same = { status: "same", headers: "unknown", body: "same" } as const;
    expect(isUnchanged(diff("d", "s"), same, { kind: "empty" })).toBe(true);
    expect(
      isUnchanged(
        diff("d", "s", { header_changes: [{ name: "X", before: "1", after: null }] }),
        same,
        { kind: "empty" },
      ),
    ).toBe(false);
    expect(
      isUnchanged(diff("d", "s"), { ...same, headers: "diff" }, { kind: "empty" }),
    ).toBe(false);
  });

  it("reconhece a mudança única de body em texto", () => {
    expect(isTextBodyChange(parseDiffJson('[{"path":"$.body","before":"a","after":"b"}]'))).toBe(true);
    expect(isTextBodyChange(parseDiffJson('[{"path":"$.a","before":1,"after":2}]'))).toBe(false);
  });
});

describe("headerRows", () => {
  it("ordena sem caixa, inclui ausentes de header_changes e marca os alterados", () => {
    const rows = headerRows(
      { headers: { "X-B": "2", Date: "d", "content-type": "json" } },
      ["X-B", "X-New"],
    );
    expect(rows).toEqual([
      { name: "content-type", value: "json", changed: false },
      { name: "Date", value: "d", changed: false },
      { name: "X-B", value: "2", changed: true },
      { name: "X-New", value: null, changed: true },
    ]);
  });

  it("devolve null quando os headers não foram registrados", () => {
    expect(headerRows({ headers: null }, [])).toBeNull();
    expect(headerRows({}, [])).toBeNull();
  });
});

describe("jsonLineGroups", () => {
  it("marca folhas pelo path no formato do backend", () => {
    const value = { a: { b: [1, 2] }, c: "x" };
    const groups = jsonLineGroups(value, new Set(["$.a.b[1]", "$.c"]), null);
    expect(marked(groups)).toEqual(["2", '"c": "x"']);
    expect(groups.flatMap((group) => group.lines).join("\n")).toBe(
      JSON.stringify(value, null, 2),
    );
  });

  it("marca a subárvore quando o path é objeto ou array", () => {
    const groups = jsonLineGroups({ a: { b: 1 } }, new Set(["$.a"]), null);
    expect(marked(groups)).toEqual(['"a": {', '"b": 1', "}"]);
  });

  it("em .length marca a abertura e os itens além do outro array", () => {
    const groups = jsonLineGroups(
      { items: [1, 2, 3] },
      new Set(["$.items.length"]),
      { items: [1] },
    );
    expect(marked(groups)).toEqual(['"items": [', "2,", "3"]);
  });

  it("chave real chamada length em objeto é um path comum", () => {
    const groups = jsonLineGroups({ length: 2 }, new Set(["$.length"]), null);
    expect(marked(groups)).toEqual(['"length": 2']);
  });

  it("path inexistente ou não resolvido não marca nada", () => {
    const groups = jsonLineGroups({ "a.b": 1 }, new Set(["$.x", "$.a"]), null);
    expect(marked(groups)).toEqual([]);
  });

  it("markAll marca tudo", () => {
    const groups = jsonLineGroups([1], new Set(), null, true);
    expect(groups).toEqual([{ marked: true, lines: ["[", "  1", "]"] }]);
  });
});

describe("buildBodyView", () => {
  it("body vazio ou ausente", () => {
    expect(buildBodyView({ body: "" }, null, new Set(), false)).toEqual({ kind: "empty" });
    expect(buildBodyView({}, null, new Set(), false)).toEqual({ kind: "empty" });
  });

  it("texto não JSON é marcado inteiro quando o body difere", () => {
    expect(buildBodyView({ body: "oi", bytes: 2 }, { body: "olá" }, new Set(), true)).toEqual({
      kind: "text",
      text: "oi",
      marked: true,
      large: false,
    });
  });

  it("JSON do lado oposto a um texto é marcado inteiro", () => {
    const view = buildBodyView({ body: { a: 1 } }, { body: "x" }, new Set(["$.body"]), true);
    expect(view.kind).toBe("json");
    if (view.kind === "json") expect(view.groups.every((group) => group.marked)).toBe(true);
  });

  it("acima de 200 KB pelo bytes do lado não formata", () => {
    const view = buildBodyView(
      { body: { a: 1 }, bytes: LARGE_BODY_BYTES + 1 },
      null,
      new Set(["$.a"]),
      true,
    );
    expect(view).toEqual({ kind: "large-json", text: '{"a":1}' });
  });

  it("sem bytes usa o tamanho do texto serializado", () => {
    const big = "x".repeat(LARGE_BODY_BYTES + 1);
    expect(buildBodyView({ body: big }, null, new Set(), false)).toMatchObject({
      kind: "text",
      large: true,
    });
  });

  it("avisa truncamento a partir de 1 MiB", () => {
    expect(mayBeTruncated({ bytes: 1048576 })).toBe(true);
    expect(mayBeTruncated({ bytes: 1048575 })).toBe(false);
    expect(mayBeTruncated(null)).toBe(false);
  });
});
