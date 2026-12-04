import type { Diff, RunMode, Step } from "../../api";
import type { ComparedResponse, ComparisonValue } from "../../api/types";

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

export interface PartComparison {
  status: ComparisonValue;
  headers: ComparisonValue;
  body: ComparisonValue;
}

export interface HeaderRow {
  name: string;
  value: string | null;
  changed: boolean;
}

export interface LineGroup {
  marked: boolean;
  lines: string[];
}

export type BodyView =
  | { kind: "empty" }
  | { kind: "text"; text: string; marked: boolean; large: boolean }
  | { kind: "json"; groups: LineGroup[] }
  | { kind: "large-json"; text: string };

export const LARGE_BODY_BYTES = 200 * 1024;
export const TRUNCATION_BYTES = 1024 * 1024;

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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseDiffJson(raw: unknown): ParsedDiff {
  const text = typeof raw === "string" ? raw : String(raw ?? "");
  if (text.trim() === "") return { kind: "empty" };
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

export function changedPaths(parsed: ParsedDiff): Set<string> {
  return new Set(
    parsed.kind === "changes" ? parsed.changes.map((change) => change.path) : [],
  );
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
    ? { before: "BEFORE", after: "AFTER" }
    : { before: "Base A", after: "Base B" };
}

function asComparison(value: unknown): ComparisonValue | null {
  return value === "same" || value === "diff" || value === "unknown"
    ? value
    : null;
}

export function statusCode(
  side: ComparedResponse | null | undefined,
): number | null {
  const code = side?.status_code;
  return typeof code === "number" && Number.isFinite(code) ? code : null;
}

// Backends sem `comparison` só comparavam o body em `passed`.
export function resolveComparison(diff: Diff): PartComparison {
  const comparison = isPlainObject(diff.comparison) ? diff.comparison : null;
  const status = asComparison(comparison?.status) ?? "unknown";

  let body = asComparison(comparison?.body);
  if (!body) {
    body =
      typeof diff.passed === "boolean"
        ? diff.passed
          ? "same"
          : "diff"
        : "unknown";
  }

  return {
    status,
    headers: asComparison(comparison?.headers) ?? "unknown",
    body,
  };
}

export function hasComparison(diff: Diff): boolean {
  return isPlainObject(diff.comparison);
}

export function hasDifference(parts: PartComparison): boolean {
  return (
    parts.status === "diff" || parts.headers === "diff" || parts.body === "diff"
  );
}

// Sem `comparison`, `passed` é a semântica antiga (só body).
export function stepPassed(diff: Diff, parts: PartComparison): boolean {
  if (typeof diff.passed === "boolean") return diff.passed;
  return parts.status !== "diff" && parts.body !== "diff";
}

// Mesma condição de "Nenhuma diferença registrada." e das respostas recolhidas.
export function isUnchanged(
  diff: Diff,
  parts: PartComparison,
  parsed: ParsedDiff,
): boolean {
  return (
    !hasDifference(parts) &&
    (diff.header_changes ?? []).length === 0 &&
    parsed.kind === "empty"
  );
}

export function hasResponses(diff: Diff): boolean {
  return diff.before !== undefined || diff.after !== undefined;
}

export function hasHeaders(diff: Diff): boolean {
  return headersOf(diff.before) !== null || headersOf(diff.after) !== null;
}

// Mudança única `$.body`: o backend compara os bodies como texto.
export function isTextBodyChange(parsed: ParsedDiff): boolean {
  return (
    parsed.kind === "changes" &&
    parsed.changes.length === 1 &&
    parsed.changes[0].path === "$.body"
  );
}

export function formatNumber(value: unknown, unit: string): string {
  return typeof value === "number" && Number.isFinite(value)
    ? `${value.toLocaleString()} ${unit}`
    : "—";
}

export function statusCodes(diff: Diff): {
  before: number | null;
  after: number | null;
} {
  return { before: statusCode(diff.before), after: statusCode(diff.after) };
}

function headersOf(
  side: ComparedResponse | null | undefined,
): Record<string, string> | null {
  return isPlainObject(side?.headers)
    ? (side.headers as Record<string, string>)
    : null;
}

// Headers do próprio lado, mais os de `header_changes` ausentes nele.
export function headerRows(
  side: ComparedResponse | null | undefined,
  changedNames: string[],
): HeaderRow[] | null {
  const own = headersOf(side);
  if (!own) return null;
  const changed = new Set(changedNames.map((name) => name.toLowerCase()));
  const present = new Set(Object.keys(own).map((name) => name.toLowerCase()));
  const names = [
    ...Object.keys(own),
    ...changedNames.filter((name) => !present.has(name.toLowerCase())),
  ];
  return [...new Set(names)]
    .sort((a, b) => {
      const x = a.toLowerCase();
      const y = b.toLowerCase();
      return x < y ? -1 : x > y ? 1 : 0;
    })
    .map((name) => ({
      name,
      value: typeof own[name] === "string" ? own[name] : null,
      changed: changed.has(name.toLowerCase()),
    }));
}

function bodySize(side: ComparedResponse, text: string): number {
  return typeof side.bytes === "number" && Number.isFinite(side.bytes)
    ? side.bytes
    : text.length;
}

export function mayBeTruncated(side: ComparedResponse | null | undefined): boolean {
  return typeof side?.bytes === "number" && side.bytes >= TRUNCATION_BYTES;
}

export function isTextBody(side: ComparedResponse | null | undefined): boolean {
  return typeof side?.body === "string";
}

// Gera as linhas do JSON formatado com os paths no mesmo formato do backend
// ($.a.b[0]), marcando os nós alterados e suas subárvores.
export function jsonLineGroups(
  value: unknown,
  changed: Set<string>,
  other: unknown,
  markAll = false,
): LineGroup[] {
  const groups: LineGroup[] = [];
  const push = (text: string, marked: boolean) => {
    const last = groups[groups.length - 1];
    if (last && last.marked === marked) last.lines.push(text);
    else groups.push({ marked, lines: [text] });
  };

  const walk = (
    node: unknown,
    otherNode: unknown,
    path: string,
    indent: string,
    prefix: string,
    suffix: string,
    inherited: boolean,
  ) => {
    const marked = inherited || changed.has(path);

    if (Array.isArray(node)) {
      const lengthChanged = changed.has(`${path}.length`);
      if (node.length === 0) {
        push(`${indent}${prefix}[]${suffix}`, marked || lengthChanged);
        return;
      }
      const otherArray = Array.isArray(otherNode) ? otherNode : null;
      push(`${indent}${prefix}[`, marked || lengthChanged);
      node.forEach((item, index) => {
        const extra =
          lengthChanged && otherArray !== null && index >= otherArray.length;
        walk(
          item,
          otherArray?.[index],
          `${path}[${index}]`,
          `${indent}  `,
          "",
          index < node.length - 1 ? "," : "",
          marked || extra,
        );
      });
      push(`${indent}]${suffix}`, marked);
      return;
    }

    if (isPlainObject(node)) {
      const keys = Object.keys(node);
      if (keys.length === 0) {
        push(`${indent}${prefix}{}${suffix}`, marked);
        return;
      }
      const otherObject = isPlainObject(otherNode) ? otherNode : null;
      push(`${indent}${prefix}{`, marked);
      keys.forEach((key, index) => {
        walk(
          node[key],
          otherObject?.[key],
          `${path}.${key}`,
          `${indent}  `,
          `${JSON.stringify(key)}: `,
          index < keys.length - 1 ? "," : "",
          marked,
        );
      });
      push(`${indent}}${suffix}`, marked);
      return;
    }

    push(`${indent}${prefix}${stringifyValue(node === undefined ? null : node)}${suffix}`, marked);
  };

  walk(value, other, "$", "", "", "", markAll);
  return groups;
}

export function buildBodyView(
  side: ComparedResponse,
  other: ComparedResponse | null | undefined,
  changed: Set<string>,
  bodyDiff: boolean,
): BodyView {
  const body = side.body;
  const textMode = isTextBody(side) || isTextBody(other);

  if (body === undefined || body === "") return { kind: "empty" };

  if (typeof body === "string") {
    return {
      kind: "text",
      text: body,
      marked: bodyDiff,
      large: bodySize(side, body) > LARGE_BODY_BYTES,
    };
  }

  let compact: string;
  try {
    compact = JSON.stringify(body) ?? "null";
  } catch {
    compact = String(body);
  }
  if (bodySize(side, compact) > LARGE_BODY_BYTES) {
    return { kind: "large-json", text: compact };
  }

  try {
    return {
      kind: "json",
      groups: jsonLineGroups(body, changed, other?.body, textMode && bodyDiff),
    };
  } catch {
    return { kind: "large-json", text: compact };
  }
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

export function entryAnchor(entry: DiffEntry): string {
  return `diff-${entry.diff.id}`;
}
