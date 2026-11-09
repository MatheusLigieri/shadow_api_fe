import { requestList, requestObject, type RequestOptions } from "./client";
import type { Diff, Run, StartDualInput, StartSingleInput } from "./types";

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

export function listDiffs(
  runId: string,
  options: RequestOptions = {},
): Promise<Diff[]> {
  return requestList<Diff>({
    method: "GET",
    path: `/runs/${encodeURIComponent(runId)}/diffs`,
    ...options,
  });
}
