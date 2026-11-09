import {
  requestList,
  requestNoContent,
  requestObject,
  type RequestOptions,
} from "./client";
import type { Step, StepInput } from "./types";

export function listSteps(
  suiteId: string,
  options: RequestOptions = {},
): Promise<Step[]> {
  return requestList<Step>({
    method: "GET",
    path: `/suites/${encodeURIComponent(suiteId)}/steps`,
    ...options,
  });
}

export function createStep(
  suiteId: string,
  input: StepInput,
  options: RequestOptions = {},
): Promise<Step> {
  return requestObject<Step>({
    method: "POST",
    path: `/suites/${encodeURIComponent(suiteId)}/steps`,
    body: input,
    ...options,
  });
}

export function updateStep(
  id: string,
  input: StepInput,
  options: RequestOptions = {},
): Promise<Step> {
  return requestObject<Step>({
    method: "PUT",
    path: `/steps/${encodeURIComponent(id)}`,
    body: input,
    ...options,
  });
}

export function deleteStep(
  id: string,
  options: RequestOptions = {},
): Promise<void> {
  return requestNoContent({
    method: "DELETE",
    path: `/steps/${encodeURIComponent(id)}`,
    ...options,
  });
}
