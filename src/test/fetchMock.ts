import { vi } from "vitest";

export const TEST_BASE_URL = "http://127.0.0.1:18080";

export interface RecordedCall {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: string | undefined;
}

type Reply = Response | (() => Response | Promise<Response>);

export function json(status: number, data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function text(status: number, body: string): Response {
  return new Response(body, { status });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}

// Substitui o fetch global; nenhuma chamada sai para a rede. Rotas não
// registradas falham com erro explícito.
export function mockFetch(routes: Record<string, Reply> = {}) {
  const calls: RecordedCall[] = [];
  const table = new Map(Object.entries(routes));

  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init: RequestInit = {}) => {
      const url = new URL(String(input));
      const method = init.method ?? "GET";
      const path = `${url.pathname}${url.search}`;
      calls.push({
        method,
        path,
        headers: { ...(init.headers as Record<string, string> | undefined) },
        body: typeof init.body === "string" ? init.body : undefined,
      });

      if (url.origin !== TEST_BASE_URL) {
        throw new Error(`Origem inesperada no teste: ${url.origin}`);
      }

      const signal = init.signal;
      if (signal?.aborted) {
        throw new DOMException("Aborted", "AbortError");
      }

      const reply = table.get(`${method} ${path}`);
      if (!reply) {
        throw new Error(`Rota não mockada: ${method} ${path}`);
      }
      return typeof reply === "function" ? reply() : reply.clone();
    },
  );

  vi.stubGlobal("fetch", fetchMock);

  return {
    calls,
    fetchMock,
    on(route: string, reply: Reply) {
      table.set(route, reply);
    },
  };
}

export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
