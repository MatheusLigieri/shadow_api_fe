import {
  requestList,
  requestNoContent,
  requestObject,
  type RequestOptions,
} from "./client";
import type { Suite } from "./types";

export function listSuites(options: RequestOptions = {}): Promise<Suite[]> {
  return requestList<Suite>({ method: "GET", path: "/suites", ...options });
}

export function createSuite(
  name: string,
  options: RequestOptions = {},
): Promise<Suite> {
  return requestObject<Suite>({
    method: "POST",
    path: "/suites",
    body: { name },
    ...options,
  });
}

export function getSuite(
  id: string,
  options: RequestOptions = {},
): Promise<Suite> {
  return requestObject<Suite>({
    method: "GET",
    path: `/suites/${encodeURIComponent(id)}`,
    ...options,
  });
}

export function deleteSuite(
  id: string,
  options: RequestOptions = {},
): Promise<void> {
  return requestNoContent({
    method: "DELETE",
    path: `/suites/${encodeURIComponent(id)}`,
    ...options,
  });
}
