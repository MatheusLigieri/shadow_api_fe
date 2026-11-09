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
}

function DiffContent({ raw, mode }: { raw: unknown; mode: RunMode }) {
  const parsed = parseDiffJson(raw);
  const labels = sideLabels(mode);

  if (parsed.kind === "empty") {
    return <p className="text-sm text-slate-400">Nenhuma mudança registrada.</p>;
  }

  if (parsed.kind === "changes") {
    return (
      <ul className="grid max-h-80 gap-2 overflow-auto">
        {parsed.changes.map((change, index) => (
          <li
            className="rounded-lg border border-white/8 bg-slate-950/50 p-3 text-sm"
            key={index}
          >
            <p className="break-all font-mono text-cyan-200">{change.path}</p>
            <dl className="mt-2 grid gap-1 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">
                  {labels.before}
                </dt>
                <dd className="break-all font-mono text-slate-100">
                  {change.before}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">
                  {labels.after}
                </dt>
                <dd className="break-all font-mono text-slate-100">
                  {change.after}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="grid gap-2">
      <p className="text-xs text-amber-200">
        {parsed.kind === "raw"
          ? "Conteúdo não formatado (JSON inválido)."
          : "Formato de diff não reconhecido; exibindo JSON."}
      </p>
      <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-white/8 bg-slate-950/50 p-3 font-mono text-xs text-slate-100">
        {parsed.text}
      </pre>
    </div>
  );
}

export function DiffCard({ entry, mode }: DiffCardProps) {
  const { diff, step } = entry;
  const formula = deltaFormula(mode);

  return (
    <li className="grid gap-4 rounded-xl border border-white/8 bg-slate-950/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {step ? (
          <h3 className="break-all font-mono text-sm font-semibold text-white">
            <span className="mr-2 text-cyan-200">{step.method}</span>
            {step.path}
          </h3>
        ) : (
          <h3
            className="font-mono text-sm font-semibold text-white"
            title={diff.step_id}
          >
            Step {shortId(String(diff.step_id))}
          </h3>
        )}
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            diff.passed
              ? "border-slate-300/20 bg-slate-300/10 text-slate-100"
              : "border-amber-200/25 bg-amber-300/10 text-amber-100"
          }`}
        >
          {diff.passed ? "Body igual" : "Body diferente"}
        </span>
      </div>

      {diff.summary && <p className="text-sm text-slate-200">{diff.summary}</p>}

      <DiffContent mode={mode} raw={diff.diff_json} />

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-400">
            Δ latência ({formula})
          </dt>
          <dd className="font-mono text-slate-100">
            {formatDelta(diff.delta_latency_ms, "ms")}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wide text-slate-400">
            Δ bytes ({formula})
          </dt>
          <dd className="font-mono text-slate-100">
            {formatDelta(diff.delta_bytes, "bytes")}
          </dd>
        </div>
      </dl>
    </li>
  );
}
