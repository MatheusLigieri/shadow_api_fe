import { Tarja } from "flyer-react";
import type { RunMode } from "../../api";
import {
  deltaFormula,
  formatDelta,
  parseDiffJson,
  shortId,
  sideLabels,
  type DiffEntry,
} from "./diffModel";

interface DiffCardProps {
  entry: DiffEntry;
  mode: RunMode;
  stepsLoading?: boolean;
}

function DiffContent({
  raw,
  mode,
  label,
}: {
  raw: unknown;
  mode: RunMode;
  label: string;
}) {
  const parsed = parseDiffJson(raw);
  const labels = sideLabels(mode);

  if (parsed.kind === "empty") {
    return <p className="diff__empty">Nenhuma mudança registrada.</p>;
  }

  if (parsed.kind === "changes") {
    return (
      <div
        aria-label={`Mudanças de ${label}`}
        className="diff-changes"
        role="region"
        tabIndex={0}
      >
        <ul>
          {parsed.changes.map((change, index) => (
            <li className="diff-change" key={index}>
              <p className="diff-change__path mono">{change.path}</p>
              <dl>
                <div>
                  <dt>{labels.before}</dt>
                  <dd className="mono">{change.before}</dd>
                </div>
                <div>
                  <dt>{labels.after}</dt>
                  <dd className="mono">{change.after}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <>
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

export function DiffCard({ entry, mode, stepsLoading = false }: DiffCardProps) {
  const { diff, step } = entry;
  const formula = deltaFormula(mode);
  const fallback = `Step ${shortId(String(diff.step_id))}`;
  const label = step ? `${step.method} ${step.path}` : fallback;

  return (
    <li className="diff">
      <div className="diff__head">
        {step ? (
          <h3 className="step-row__title">
            <span className="method">{step.method}</span>
            <span className="mono break-any">{step.path}</span>
          </h3>
        ) : stepsLoading ? (
          <h3 className="step-row__title">Carregando step…</h3>
        ) : (
          <h3 className="step-row__title" title={String(diff.step_id)}>
            <span className="mono break-any">{fallback}</span>
          </h3>
        )}
        <Tarja variant={diff.passed ? "outline" : "ink"}>
          {diff.passed ? "Body igual" : "Body diferente"}
        </Tarja>
      </div>

      {diff.summary && <p className="diff__summary">{diff.summary}</p>}

      <DiffContent label={label} mode={mode} raw={diff.diff_json} />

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
