import type { Diff, RunMode, Step } from "../../api";

export interface DiffChange {
  path: string;
  before: string;
  after: string;
}

export type ParsedDiff =
  | { kind: "empty" }
  | { kind: "changes"; changes: DiffChange[] }
  | { kind: "json"; text: string }
  | { kind: "raw"; text: string };

export interface DiffEntry {
  diff: Diff;
  step: Step | null;
  order: number;
}

function stringifyValue(value: unknown): string {
  if (value === undefined) return "(ausente)";
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function isChange(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    typeof (value as Record<string, unknown>).path === "string"
  );
}

export function parseDiffJson(raw: unknown): ParsedDiff {
  const text = typeof raw === "string" ? raw : String(raw ?? "");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { kind: "raw", text };
  }

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) return { kind: "empty" };
    if (parsed.every(isChange)) {
      return {
        kind: "changes",
        changes: parsed.map((item) => {
          const change = item as Record<string, unknown>;
          return {
            path: change.path as string,
            before: stringifyValue(change.before),
            after: stringifyValue(change.after),
          };
        }),
      };
    }
  }

  return { kind: "json", text: JSON.stringify(parsed, null, 2) ?? text };
}

export function formatDelta(value: unknown, unit: string): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  if (value === 0) return `0 ${unit}`;
  return `${value > 0 ? "+" : "−"}${Math.abs(value)} ${unit}`;
}

export function deltaFormula(mode: RunMode): string {
  return mode === "DUAL" ? "B − A" : "AFTER − BEFORE";
}

export function sideLabels(mode: RunMode): { before: string; after: string } {
  return mode === "SINGLE"
    ? { before: "Anterior", after: "Posterior" }
    : { before: "before", after: "after" };
}

export function buildEntries(
  diffs: Diff[],
  steps: Step[] | null,
): DiffEntry[] {
  const byId = new Map((steps ?? []).map((step) => [step.id, step]));
  const entries = diffs.map((diff, order) => ({
    diff,
    step: byId.get(diff.step_id) ?? null,
    order,
  }));

  return entries.sort((a, b) => {
    if (a.step && b.step) return a.step.position - b.step.position || a.order - b.order;
    if (a.step) return -1;
    if (b.step) return 1;
    return a.order - b.order;
  });
}

export function shortId(id: string): string {
  return id.length > 8 ? `${id.slice(0, 8)}…` : id;
}
