import { describe, expect, it } from "vitest";
import { json, mockFetch, noContent, text } from "../test/fetchMock";
import {
  continueSingle,
  createStep,
  createSuite,
  deleteStep,
  deleteSuite,
  getRun,
  getSuite,
  listDiffs,
  listSteps,
  listSuites,
  startDual,
  startSingle,
  updateStep,
  type StepInput,
} from "./index";

const stepInput: StepInput = {
  position: 0,
  method: "GET",
  path: "/a",
  headers_json: "{}",
  body_text: "",
  extractors_json: null,
};

describe("operações da API", () => {
  it("suites usam método, path e payload do contrato", async () => {
    const { calls } = mockFetch({
      "GET /suites": text(200, "null"),
      "POST /suites": json(201, { id: "s 1", name: "Nova" }),
      "GET /suites/s%201": json(200, { id: "s 1", name: "Nova" }),
    });

    await expect(listSuites()).resolves.toEqual([]);
    await createSuite("Nova");
    await getSuite("s 1");

    expect(calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      "GET /suites",
      "POST /suites",
      "GET /suites/s%201",
    ]);
    expect(JSON.parse(calls[1].body ?? "")).toEqual({ name: "Nova" });
  });

  it("deleteSuite envia DELETE sem body e não parseia o 204", async () => {
    const { calls } = mockFetch({
      "DELETE /suites/s%2F1": noContent(),
      "DELETE /suites/s2": json(409, {
        error: "suite has a run in progress",
        timestamp: "2026-12-02T00:00:00Z",
      }),
      "DELETE /suites/s3": text(500, "panic at /internal/db"),
    });

    await expect(deleteSuite("s/1")).resolves.toBeUndefined();
    expect(calls[0].method).toBe("DELETE");
    expect(calls[0].body).toBeUndefined();

    await expect(deleteSuite("s2")).rejects.toMatchObject({
      kind: "http",
      status: 409,
    });
    const serverError = await deleteSuite("s3").catch((error: unknown) => error);
    expect(serverError).toMatchObject({ kind: "http", status: 500 });
    expect((serverError as Error).message).not.toContain("internal");
  });

  it("steps usam método, path e payload do contrato", async () => {
    const { calls } = mockFetch({
      "GET /suites/s1/steps": text(200, "null"),
      "POST /suites/s1/steps": json(201, { id: "st1" }),
      "PUT /steps/st%2F1": json(200, { id: "st/1" }),
      "DELETE /steps/st1": noContent(),
    });

    await expect(listSteps("s1")).resolves.toEqual([]);
    await createStep("s1", stepInput);
    await updateStep("st/1", { ...stepInput, position: 3 });
    await expect(deleteStep("st1")).resolves.toBeUndefined();

    expect(calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      "GET /suites/s1/steps",
      "POST /suites/s1/steps",
      "PUT /steps/st%2F1",
      "DELETE /steps/st1",
    ]);
    expect(JSON.parse(calls[1].body ?? "")).toEqual(stepInput);
    expect(JSON.parse(calls[2].body ?? "")).toEqual({ ...stepInput, position: 3 });
    expect(calls[3].body).toBeUndefined();
  });

  it("runs usam método, path e payload do contrato", async () => {
    const run = { id: "r1", status: "COMPLETED" };
    const { calls } = mockFetch({
      "POST /runs/dual": json(200, run),
      "POST /runs/single/start": json(200, run),
      "GET /runs/r1": json(200, run),
      "POST /runs/r1/continue": json(200, run),
      "GET /runs/r1/diffs": text(200, "null"),
    });

    await startDual({ suite_id: "s1", base_a: "http://a", base_b: "http://b" });
    await startSingle({ suite_id: "s1", base: "http://x" });
    await getRun("r1");
    await continueSingle("r1");
    await expect(listDiffs("r1")).resolves.toEqual([]);

    expect(calls.map((call) => `${call.method} ${call.path}`)).toEqual([
      "POST /runs/dual",
      "POST /runs/single/start",
      "GET /runs/r1",
      "POST /runs/r1/continue",
      "GET /runs/r1/diffs",
    ]);
    expect(JSON.parse(calls[0].body ?? "")).toEqual({
      suite_id: "s1",
      base_a: "http://a",
      base_b: "http://b",
    });
    expect(JSON.parse(calls[1].body ?? "")).toEqual({
      suite_id: "s1",
      base: "http://x",
    });
    expect(calls[3].body).toBeUndefined();
    expect(calls[3].headers["Content-Type"]).toBeUndefined();
  });

  it("listDiffs normaliza header_changes", async () => {
    mockFetch({
      "GET /runs/r1/diffs": json(200, [
        { id: "a", header_changes: null },
        { id: "b" },
        {
          id: "c",
          header_changes: [
            { name: "X-A", before: "1", after: null },
            { name: 3, before: "x", after: "y" },
            { name: "X-B", before: 2 },
          ],
        },
      ]),
    });

    const diffs = await listDiffs("r1");
    expect(diffs.map((diff) => diff.header_changes)).toEqual([
      [],
      [],
      [
        { name: "X-A", before: "1", after: null },
        { name: "X-B", before: null, after: null },
      ],
    ]);
  });
});
