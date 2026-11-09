import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiRequestError } from "../api";
import { deferred } from "../test/fetchMock";
import { useSubmit } from "./useSubmit";

describe("useSubmit", () => {
  it("devolve o resultado e controla pending", async () => {
    const pending = deferred<string>();
    const action = vi.fn((_value: number, _signal: AbortSignal) => pending.promise);
    const { result } = renderHook(() => useSubmit(action));

    let promise!: Promise<string | undefined>;
    act(() => {
      promise = result.current.submit(1);
    });
    expect(result.current.pending).toBe(true);
    expect(action.mock.calls[0][0]).toBe(1);
    expect(action.mock.calls[0][1]).toBeInstanceOf(AbortSignal);

    await act(async () => pending.resolve("ok"));
    await expect(promise).resolves.toBe("ok");
    expect(result.current.pending).toBe(false);
  });

  it("ignora envio duplicado enquanto há um pendente", async () => {
    const pending = deferred<string>();
    const action = vi.fn(() => pending.promise);
    const { result } = renderHook(() => useSubmit(action));

    let second: Promise<string | undefined> | undefined;
    act(() => {
      void result.current.submit();
      second = result.current.submit();
    });
    await expect(second).resolves.toBeUndefined();
    expect(action).toHaveBeenCalledTimes(1);
    await act(async () => pending.resolve("ok"));
  });

  it("expõe erro, devolve undefined e permite limpar", async () => {
    const apiError = new ApiRequestError("http", "inválido", 400);
    const { result } = renderHook(() =>
      useSubmit(() => Promise.reject(apiError)),
    );

    let value: unknown = "x";
    await act(async () => {
      value = await result.current.submit();
    });
    expect(value).toBeUndefined();
    expect(result.current.error).toBe(apiError);
    expect(result.current.pending).toBe(false);

    act(() => result.current.clearError());
    expect(result.current.error).toBeNull();
  });

  it("aborta ao desmontar sem registrar erro", async () => {
    let captured: AbortSignal | undefined;
    const pending = deferred<string>();
    const { result, unmount } = renderHook(() =>
      useSubmit((signal: AbortSignal) => {
        captured = signal;
        return pending.promise;
      }),
    );

    let promise!: Promise<string | undefined>;
    act(() => {
      promise = result.current.submit();
    });
    unmount();
    expect(captured?.aborted).toBe(true);
    pending.reject(new DOMException("Aborted", "AbortError"));
    await expect(promise).resolves.toBeUndefined();
    expect(result.current.error).toBeNull();
  });
});
