import { useId, useMemo, useState } from "react";
import { Tarja } from "flyer-react";
import type { RunMode } from "../../api";
import type { ComparedResponse, ComparisonValue } from "../../api/types";
import { Button } from "../../components/Button";
import { BodyPane } from "./BodyPane";
import { Absent, ChangeList, HeaderList } from "./HeadersTable";
import {
  changedPaths,
  deltaFormula,
  entryAnchor,
  formatDelta,
  formatNumber,
  hasComparison,
  hasResponses,
  headerRows,
  isTextBodyChange,
  isUnchanged,
  parseDiffJson,
  resolveComparison,
  shortId,
  sideLabels,
  statusCode,
  statusCodes,
  stepPassed,
  type DiffEntry,
  type ParsedDiff,
  type PartComparison,
} from "./diffModel";

interface DiffCardProps {
  entry: DiffEntry;
  mode: RunMode;
  stepsLoading?: boolean;
}

type Labels = { before: string; after: string };
type Codes = { before: number | null; after: number | null };

const GLYPH: Record<ComparisonValue, string> = {
  same: "=",
  diff: "≠",
  unknown: "?",
};

const WORD: Record<ComparisonValue, string> = {
  same: "igual",
  diff: "diferente",
  unknown: "sem dados",
};

function code(value: number | null) {
  return value === null ? "—" : String(value);
}

function flags(parts: PartComparison) {
  return [
    { key: "status", label: "Status", value: parts.status },
    { key: "headers", label: "Headers", value: parts.headers },
    { key: "body", label: "Body", value: parts.body },
  ] as const;
}

export function CompareFlags({
  parts,
  codes,
  compact = false,
}: {
  parts: PartComparison;
  codes: Codes;
  compact?: boolean;
}) {
  const withCodes = !compact && codes.before !== null && codes.after !== null;

  return (
    <dl className={compact ? "compare-flags compare-flags--compact" : "compare-flags"}>
      {flags(parts).map((flag) => (
        <div className={`compare-flag compare-flag--${flag.value}`} key={flag.key}>
          <dt>{flag.label}:</dt>
          <dd>
            <span aria-hidden="true" className="compare-flag__glyph">
              {GLYPH[flag.value]}
            </span>
            <span>
              {WORD[flag.value]}
              {flag.key === "status" && withCodes && parts.status !== "unknown" && (
                <>
                  {" ("}
                  <span className="mono">
                    {parts.status === "diff"
                      ? `${codes.before} → ${codes.after}`
                      : codes.before}
                  </span>
                  )
                </>
              )}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function entryLabel(entry: DiffEntry, stepsLoading: boolean): string {
  if (entry.step) return `${entry.step.method} ${entry.step.path}`;
  if (stepsLoading) return "Carregando step…";
  return `Step ${shortId(String(entry.diff.step_id))}`;
}

export function EntryTitle({
  entry,
  stepsLoading,
  stacked = false,
}: {
  entry: DiffEntry;
  stepsLoading: boolean;
  stacked?: boolean;
}) {
  const { diff, step } = entry;
  if (step) {
    return (
      <>
        <span className={stacked ? "diff__position diff__position--stacked" : "diff__position"}>
          {`Posição ${step.position}`}
          {!stacked && " · "}
        </span>{" "}
        <span className="method">{step.method}</span>{" "}
        <span className="mono break-any">{step.path}</span>
      </>
    );
  }
  if (stepsLoading) return <>Carregando step…</>;
  return (
    <span className="mono break-any" title={String(diff.step_id)}>
      {`Step ${shortId(String(diff.step_id))}`}
    </span>
  );
}

function BodyChanges({
  parsed,
  labels,
  label,
  textNote,
}: {
  parsed: ParsedDiff;
  labels: Labels;
  label: string;
  textNote: boolean;
}) {
  if (parsed.kind === "empty") return null;

  if (parsed.kind === "changes") {
    const hasNull = parsed.changes.some(
      (change) => change.before === "null" || change.after === "null",
    );
    return (
      <>
        <p className="diff__group">Body</p>
        {textNote ? (
          <p className="diff__note">
            O body em texto (não JSON) é diferente entre os lados. Compare em
            “Respostas”.
          </p>
        ) : (
          <>
            <ChangeList
              items={parsed.changes.map((change) => ({
                key: change.path,
                before: change.before,
                after: change.after,
              }))}
              label={`Mudanças de body de ${label}`}
              labels={labels}
            />
            {hasNull && (
              <p className="diff__note">
                null pode indicar valor nulo ou chave ausente naquele lado.
              </p>
            )}
          </>
        )}
      </>
    );
  }

  return (
    <>
      <p className="diff__group">Body</p>
      <p className="diff__label">
        {parsed.kind === "raw"
          ? "Conteúdo não formatado (JSON inválido)."
          : "Formato de diff não reconhecido; exibindo JSON."}
      </p>
      <pre
        aria-label="Conteúdo bruto do diff"
        className="diff-raw mono"
        role="region"
        tabIndex={0}
      >
        {parsed.text}
      </pre>
    </>
  );
}

function ResponseColumn({
  side,
  other,
  sideLabel,
  title,
  statusDiff,
  bodyDiff,
  changed,
  changedHeaders,
}: {
  side: ComparedResponse | null | undefined;
  other: ComparedResponse | null | undefined;
  sideLabel: string;
  title: string;
  statusDiff: boolean;
  bodyDiff: boolean;
  changed: Set<string>;
  changedHeaders: string[];
}) {
  const titleId = useId();
  const rows = useMemo(
    () => (side ? headerRows(side, changedHeaders) : null),
    [side, changedHeaders],
  );

  return (
    <section aria-labelledby={titleId} className="response">
      <p className="response__title" id={titleId}>
        {sideLabel}
      </p>
      {!side ? (
        <p className="diff__note">Resposta não registrada.</p>
      ) : (
        <>
          <dl className="response__metrics">
            <div>
              <dt>Status</dt>
              <dd className={statusDiff ? "is-changed" : undefined}>
                {statusDiff && (
                  <>
                    <span aria-hidden="true" className="change-glyph">
                      ≠
                    </span>
                    <span className="visually-hidden">diferente: </span>
                  </>
                )}
                <span className="mono response__code">
                  {code(statusCode(side))}
                </span>
              </dd>
            </div>
            <div>
              <dt>Latência</dt>
              <dd>{formatNumber(side.latency_ms, "ms")}</dd>
            </div>
            <div>
              <dt>Tamanho</dt>
              <dd>{formatNumber(side.bytes, "bytes")}</dd>
            </div>
          </dl>
          <div className="response__block">
            <p className="response__label">Headers</p>
            <HeaderList label={`Headers de ${sideLabel} de ${title}`} rows={rows} />
          </div>
          <BodyPane
            bodyDiff={bodyDiff}
            changed={changed}
            label={`Body de ${sideLabel} de ${title}`}
            other={other}
            side={side}
          />
        </>
      )}
    </section>
  );
}

export function DiffCard({ entry, mode, stepsLoading = false }: DiffCardProps) {
  const { diff } = entry;
  const formula = deltaFormula(mode);
  const labels = sideLabels(mode);
  const title = entryLabel(entry, stepsLoading);
  const parts = useMemo(() => resolveComparison(diff), [diff]);
  const codes = statusCodes(diff);
  const passed = stepPassed(diff, parts);
  const comparison = hasComparison(diff);
  const parsed = useMemo(() => parseDiffJson(diff.diff_json), [diff.diff_json]);
  const changed = useMemo(() => changedPaths(parsed), [parsed]);
  const headerChanges = diff.header_changes ?? [];
  const changedHeaders = useMemo(
    () => (diff.header_changes ?? []).map((change) => change.name),
    [diff.header_changes],
  );
  const unchanged = isUnchanged(diff, parts, parsed);
  const responses = hasResponses(diff);
  const textNote =
    isTextBodyChange(parsed) && Boolean(diff.before) && Boolean(diff.after);
  const [open, setOpen] = useState(!unchanged);
  const responsesId = useId();

  return (
    <li className="diff">
      <div className="diff__head">
        <h3 className="diff__title" id={entryAnchor(entry)} tabIndex={-1}>
          <EntryTitle entry={entry} stacked stepsLoading={stepsLoading} />
        </h3>
        <Tarja variant={passed ? "outline" : "ink"}>
          {comparison
            ? passed
              ? "Status e body iguais"
              : "Status ou body diferente"
            : passed
              ? "Body igual"
              : "Body diferente"}
        </Tarja>
      </div>

      <CompareFlags codes={codes} parts={parts} />

      {!comparison && diff.summary && (
        <p className="diff__summary">
          Resumo do serviço: <span lang="en">{diff.summary}</span>
        </p>
      )}

      <div className="diff__section">
        <h4 className="diff__subtitle">O que mudou</h4>
        {unchanged ? (
          <p className="diff__empty">Nenhuma diferença registrada.</p>
        ) : (
          <>
            {parts.status === "diff" && (
              <>
                <p className="diff__group">Status</p>
                <p className="diff__status-change">
                  {`${labels.before} `}
                  <strong className="mono">{code(codes.before)}</strong>
                  {` → ${labels.after} `}
                  <strong className="mono">{code(codes.after)}</strong>
                </p>
              </>
            )}
            {headerChanges.length > 0 && (
              <>
                <p className="diff__group">Headers</p>
                <ChangeList
                  items={headerChanges.map((change) => ({
                    key: change.name,
                    before: change.before === null ? <Absent /> : change.before,
                    after: change.after === null ? <Absent /> : change.after,
                  }))}
                  label={`Mudanças de headers de ${title}`}
                  labels={labels}
                />
              </>
            )}
            <BodyChanges
              label={title}
              labels={labels}
              parsed={parsed}
              textNote={textNote}
            />
          </>
        )}
      </div>

      {responses ? (
        <div className="diff__section">
          <div className="diff__section-head">
            <h4 className="diff__subtitle">Respostas</h4>
            {unchanged && (
              <Button
                aria-controls={responsesId}
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                size="sm"
                type="button"
                variant="secondary"
              >
                {open ? "Ocultar respostas" : "Mostrar respostas"}
              </Button>
            )}
          </div>
          <div className="responses" hidden={!open} id={responsesId}>
            {open && (
              <>
                <ResponseColumn
                  bodyDiff={parts.body === "diff"}
                  changed={changed}
                  changedHeaders={changedHeaders}
                  other={diff.after}
                  side={diff.before}
                  sideLabel={labels.before}
                  statusDiff={parts.status === "diff"}
                  title={title}
                />
                <ResponseColumn
                  bodyDiff={parts.body === "diff"}
                  changed={changed}
                  changedHeaders={changedHeaders}
                  other={diff.before}
                  side={diff.after}
                  sideLabel={labels.after}
                  statusDiff={parts.status === "diff"}
                  title={title}
                />
              </>
            )}
          </div>
        </div>
      ) : (
        <p className="diff__note">
          As respostas completas não foram informadas pelo serviço.
        </p>
      )}

      <dl className="meta meta--pair deltas">
        <div>
          <dt>Δ latência ({formula})</dt>
          <dd className="mono">{formatDelta(diff.delta_latency_ms, "ms")}</dd>
        </div>
        <div>
          <dt>Δ bytes ({formula})</dt>
          <dd className="mono">{formatDelta(diff.delta_bytes, "bytes")}</dd>
        </div>
      </dl>
    </li>
  );
}
