export type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "DELETE"
  | "PATCH"
  | "HEAD"
  | "OPTIONS";

export type RunMode = "DUAL" | "SINGLE";

export type RunStatus = "RUNNING" | "WAITING_USER" | "COMPLETED" | "FAILED";

export interface Suite {
  id: string;
  name: string;
}

export interface Step {
  id: string;
  suite_id: string;
  position: number;
  method: HttpMethod;
  path: string;
  headers_json: string;
  body_text: string;
  extractors_json: string | null;
}

export interface StepInput {
  position: number;
  method: HttpMethod;
  path: string;
  headers_json: string;
  body_text: string;
  extractors_json: string | null;
}

export interface Run {
  id: string;
  suite_id: string;
  mode: RunMode;
  status: RunStatus;
  base_a?: string | null;
  base_b?: string | null;
  base_single?: string | null;
  error?: string | null;
  created_at: string;
}

export interface StartDualInput {
  suite_id: string;
  base_a: string;
  base_b: string;
}

export interface StartSingleInput {
  suite_id: string;
  base: string;
}

export interface Diff {
  id: string;
  run_id: string;
  step_id: string;
  passed: boolean;
  diff_json: string;
  summary: string;
  delta_latency_ms: number;
  delta_bytes: number;
}

export interface ApiError {
  error: string;
  timestamp: string;
}
