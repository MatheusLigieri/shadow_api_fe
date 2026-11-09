import { describe, expect, it } from "vitest";
import { json, mockFetch, noContent, TEST_BASE_URL, text } from "../test/fetchMock";
import { ApiRequestError } from "./errors";
import { requestList, requestNoContent, requestObject } from "./client";

describe("requestObject", () => {
  it("usa a base configurada e envia JSON com Content-Type", async () => {
    const { calls, fetchMock } = mockFetch({
      "POST /suites": json(201, { id: "1", name: "a" }),
    });

    await expect(
      requestObject({ method: "POST", path: "/suites", body: { name: "a" } }),
    ).resolves.toEqual({ id: "1", name: "a" });

    expect(fetchMock.mock.calls[0][0]).toBe(`${TEST_BASE_URL}/suites`);
    expect(calls[0].headers).toEqual({
      Accept: "application/json",
      "Content-Type": "application/json",
    });
    expect(calls[0].body).toBe('{"name":"a"}');
  });

  it("não envia Content-Type nem body sem payload", async () => {
    const { calls } = mockFetch({ "GET /suites/1": json(200, { id: "1" }) });
    await requestObject({ method: "GET", path: "/suites/1" });
    expect(calls[0].headers).toEqual({ Accept: "application/json" });
    expect(calls[0].body).toBeUndefined();
  });

  it("rejeita corpo que não é objeto", async () => {
    for (const data of [null, [], "x", 1]) {
      mockFetch({ "GET /x": json(200, data) });
      await expect(
        requestObject({ method: "GET", path: "/x" }),
      ).rejects.toMatchObject({ kind: "invalid-response", status: 200 });
    }
  });

  it("rejeita JSON inválido em resposta de sucesso", async () => {
    mockFetch({ "GET /x": text(200, "<html>") });
    await expect(
      requestObject({ method: "GET", path: "/x" }),
    ).rejects.toMatchObject({ kind: "invalid-response" });
  });
});

describe("requestList", () => {
  it("normaliza null para lista vazia", async () => {
    mockFetch({ "GET /suites": text(200, "null") });
    await expect(requestList({ method: "GET", path: "/suites" })).resolves.toEqual([]);
  });

  it("devolve a lista recebida", async () => {
    mockFetch({ "GET /suites": json(200, [{ id: "1" }]) });
    await expect(requestList({ method: "GET", path: "/suites" })).resolves.toEqual([
      { id: "1" },
    ]);
  });

  it("rejeita objeto onde se espera lista", async () => {
    mockFetch({ "GET /suites": json(200, { id: "1" }) });
    await expect(
      requestList({ method: "GET", path: "/suites" }),
    ).rejects.toMatchObject({ kind: "invalid-response" });
  });
});

describe("requestNoContent", () => {
  it("aceita 204 sem ler o corpo", async () => {
    const response = noContent();
    const textSpy = () => {
      throw new Error("204 não deve ser lido");
    };
    response.text = textSpy;
    response.json = textSpy;
    mockFetch({ "DELETE /steps/1": () => response });
    await expect(
      requestNoContent({ method: "DELETE", path: "/steps/1" }),
    ).resolves.toBeUndefined();
  });
});

describe("falhas", () => {
  it("converte erro HTTP não JSON em ApiRequestError", async () => {
    mockFetch({ "GET /x": text(404, "404 page not found") });
    const error = await requestObject({ method: "GET", path: "/x" }).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({ kind: "http", status: 404 });
  });

  it("converte falha de rede sem expor URL", async () => {
    mockFetch();
    const error = (await requestObject({ method: "GET", path: "/x" }).catch(
      (caught: unknown) => caught,
    )) as ApiRequestError;
    expect(error.kind).toBe("network");
    expect(error.message).not.toContain("127.0.0.1");
    expect(error.message).not.toContain("/x");
  });

  it("repassa AbortError sem converter", async () => {
    mockFetch({ "GET /x": json(200, {}) });
    const controller = new AbortController();
    controller.abort();
    await expect(
      requestObject({ method: "GET", path: "/x", signal: controller.signal }),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
