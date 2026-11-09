import { useCallback, useEffect, useRef, useState } from "react";
import { ApiRequestError, isAbortError } from "../api";

export type RequestStatus = "loading" | "success" | "error";

interface RequestState<T> {
  status: RequestStatus;
  data: T | null;
  error: ApiRequestError | null;
}

const UNEXPECTED_MESSAGE = "Ocorreu um erro inesperado. Tente novamente.";

export function toApiRequestError(error: unknown): ApiRequestError {
  return error instanceof ApiRequestError
    ? error
    : new ApiRequestError("invalid-response", UNEXPECTED_MESSAGE);
}

// Executa uma leitura ao montar e quando `deps` mudam; `reload` repete a chamada.
// Cancela a requisição anterior e descarta respostas obsoletas.
export function useRequest<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly unknown[] = [],
) {
  const [state, setState] = useState<RequestState<T>>({
    status: "loading",
    data: null,
    error: null,
  });
  const [reloadToken, setReloadToken] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    const controller = new AbortController();
    setState((current) =>
      current.status === "loading" && current.data === null
        ? current
        : { status: "loading", data: null, error: null },
    );

    fetcherRef
      .current(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setState({ status: "success", data, error: null });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted || isAbortError(error)) {
          return;
        }
        setState({ status: "error", data: null, error: toApiRequestError(error) });
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken]);

  const reload = useCallback(() => setReloadToken((value) => value + 1), []);

  return { ...state, reload };
}
