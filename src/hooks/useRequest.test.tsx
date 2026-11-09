import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "../api";
import { deferred } from "../test/fetchMock";
import { toApiRequestError, useRequest } from "./useRequest";

describe("useRequest", () => {
  it("carrega e expõe sucesso", async () => {
    const { result } = renderHook(() => useRequest(async () => "ok"));
    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current.data).toBe("ok");
  });

  it("normaliza erros desconhecidos e mantém ApiRequestError", async () => {
    const apiError = new ApiRequestError("http", "falhou", 400);
    const { result, rerender } = renderHook(
      ({ error }: { error: unknown }) =>
        useRequest(() => Promise.reject(error), [error]),
      { initialProps: { error: apiError as unknown } },
    );
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current.error).toBe(apiError);

    rerender({ error: new TypeError("boom") });
    await waitFor(() =>
      expect(result.current.error?.kind).toBe("invalid-response"),
    );
    expect(result.current.error?.message).not.toContain("boom");
  });

  it("descarta resposta obsoleta e aborta a anterior quando deps mudam", async () => {
    const first = deferred<string>();
    const signals: AbortSignal[] = [];
    const { result, rerender } = renderHook(
      ({ id }: { id: string }) =>
        useRequest((signal) => {
          signals.push(signal);
          return id === "a" ? first.promise : Promise.resolve("b");
        }, [id]),
      { initialProps: { id: "a" } },
    );

    rerender({ id: "b" });
    await waitFor(() => expect(result.current.data).toBe("b"));
    expect(signals[0].aborted).toBe(true);

    await act(async () => first.resolve("a"));
    expect(result.current.data).toBe("b");
  });

  it("não registra erro após abort", async () => {
    const pending = deferred<string>();
    const { result, unmount } = renderHook(() =>
      useRequest(() => pending.promise),
    );
    unmount();
    await act(async () =>
      pending.reject(new DOMException("Aborted", "AbortError")),
    );
    expect(result.current.status).toBe("loading");
  });

  it("reload repete a chamada", async () => {
    const fetcher = vi.fn(async () => "x");
    const { result } = renderHook(() => useRequest(fetcher));
    await waitFor(() => expect(result.current.status).toBe("success"));
    act(() => result.current.reload());
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  });
});

describe("toApiRequestError", () => {
  it("usa mensagem genérica para erros desconhecidos", () => {
    expect(toApiRequestError("x").message).toBe(
      "Ocorreu um erro inesperado. Tente novamente.",
    );
  });
});
