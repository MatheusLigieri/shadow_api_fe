import { API_BASE_URL } from "../config/api";
import {
  httpError,
  invalidResponseError,
  isAbortError,
  networkError,
} from "./errors";

export interface RequestOptions {
  signal?: AbortSignal;
}

interface InternalRequest {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  body?: unknown;
  signal?: AbortSignal;
}

async function send(request: InternalRequest): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const init: RequestInit = {
    method: request.method,
    headers,
    signal: request.signal,
  };

  if (request.body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(request.body);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${request.path}`, init);
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw networkError();
  }

  if (!response.ok) {
    throw httpError(response.status, await readText(response));
  }

  return response;
}

async function readText(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

async function readJson(response: Response): Promise<unknown> {
  let text: string;

  try {
    text = await response.text();
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }
    throw invalidResponseError(response.status);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw invalidResponseError(response.status);
  }
}

export async function requestObject<T>(request: InternalRequest): Promise<T> {
  const response = await send(request);
  const data = await readJson(response);

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw invalidResponseError(response.status);
  }

  return data as T;
}

export async function requestList<T>(request: InternalRequest): Promise<T[]> {
  const response = await send(request);
  const data = await readJson(response);

  // O backend pode serializar listas vazias como null.
  if (data === null) {
    return [];
  }

  if (!Array.isArray(data)) {
    throw invalidResponseError(response.status);
  }

  return data as T[];
}

export async function requestNoContent(
  request: InternalRequest,
): Promise<void> {
  const response = await send(request);

  // 204 não tem body: descarta o fluxo sem interpretá-lo.
  await response.body?.cancel().catch(() => undefined);
}
