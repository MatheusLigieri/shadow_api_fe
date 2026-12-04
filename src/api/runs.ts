import { requestList, requestObject, type RequestOptions } from "./client";
import type {
  Diff,
  HeaderChange,
  Run,
  StartDualInput,
  StartSingleInput,
} from "./types";

export function startDual(
  input: StartDualInput,
  options: RequestOptions = {},
): Promise<Run> {
  return requestObject<Run>({
    method: "POST",
    path: "/runs/dual",
    body: input,
    ...options,
  });
}

export function startSingle(
  input: StartSingleInput,
  options: RequestOptions = {},
): Promise<Run> {
  return requestObject<Run>({
    method: "POST",
    path: "/runs/single/start",
    body: input,
    ...options,
  });
}

export function getRun(
  id: string,
  options: RequestOptions = {},
): Promise<Run> {
  return requestObject<Run>({
    method: "GET",
    path: `/runs/${encodeURIComponent(id)}`,
    ...options,
  });
}

// Sem body e sem Content-Type, conforme o contrato.
export function continueSingle(
  id: string,
  options: RequestOptions = {},
): Promise<Run> {
  return requestObject<Run>({
    method: "POST",
    path: `/runs/${encodeURIComponent(id)}/continue`,
    ...options,
  });
}

function normalizeHeaderChanges(value: unknown): HeaderChange[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null) return [];
    const { name, before, after } = item as Record<string, unknown>;
    if (typeof name !== "string") return [];
    return [
      {
        name,
        before: typeof before === "string" ? before : null,
        after: typeof after === "string" ? after : null,
      },
    ];
  });
}

export async function listDiffs(
  runId: string,
  options: RequestOptions = {},
): Promise<Diff[]> {
  const diffs = await requestList<Diff>({
    method: "GET",
    path: `/runs/${encodeURIComponent(runId)}/diffs`,
    ...options,
  });
  return diffs.map((diff) =>
    typeof diff === "object" && diff !== null
      ? { ...diff, header_changes: normalizeHeaderChanges(diff.header_changes) }
      : diff,
  );
}
