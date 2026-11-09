import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiRequestError } from "../api";
import { isAbortError } from "../api";
import { toApiRequestError } from "./useRequest";

// Executa uma ação (ex.: POST). Ignora novos envios enquanto há um pendente e
// aborta a chamada ao desmontar. Retorna o resultado, ou undefined se falhou.
export function useSubmit<A extends unknown[], R>(
  action: (...args: [...A, AbortSignal]) => Promise<R>,
) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiRequestError | null>(null);
  const pendingRef = useRef(false);
  const controllerRef = useRef<AbortController | null>(null);
  const actionRef = useRef(action);
  actionRef.current = action;

  useEffect(() => () => controllerRef.current?.abort(), []);

  const submit = useCallback(async (...args: A): Promise<R | undefined> => {
    if (pendingRef.current) {
      return undefined;
    }

    const controller = new AbortController();
    controllerRef.current = controller;
    pendingRef.current = true;
    setPending(true);
    setError(null);

    try {
      return await actionRef.current(...args, controller.signal);
    } catch (caught) {
      if (!controller.signal.aborted && !isAbortError(caught)) {
        setError(toApiRequestError(caught));
      }
      return undefined;
    } finally {
      pendingRef.current = false;
      if (!controller.signal.aborted) {
        setPending(false);
      }
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { submit, pending, error, clearError };
}
