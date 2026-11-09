import { listDiffs, listSteps, type Run } from "../../api";
import { Button } from "../../components/Button";
import { Message } from "../../components/Message";
import { SkeletonList } from "../../components/Skeleton";
import { useRequest } from "../../hooks/useRequest";
import { DiffCard } from "./DiffCard";
import { buildEntries } from "./diffModel";

interface ResultsSectionProps {
  run: Run;
}

export function ResultsSection({ run }: ResultsSectionProps) {
  const diffs = useRequest(
    (signal) => listDiffs(run.id, { signal }),
    [run.id],
  );
  const steps = useRequest(
    (signal) => listSteps(run.suite_id, { signal }),
    [run.suite_id],
  );

  let content;

  if (diffs.status === "loading") {
    content = <SkeletonList label="Carregando resultados..." rows={3} />;
  } else if (diffs.status === "error") {
    content = (
      <div className="grid justify-items-start gap-4">
        <Message tone="error">
          {diffs.error?.message ?? "Não foi possível carregar os resultados."}
        </Message>
        <Button onClick={diffs.reload} type="button">
          Tentar novamente
        </Button>
      </div>
    );
  } else if (!diffs.data || diffs.data.length === 0) {
    content = (
      <Message>A API não retornou entradas de diff para esta run.</Message>
    );
  } else {
    const entries = buildEntries(
      diffs.data,
      steps.status === "success" ? steps.data : null,
    );
    const different = diffs.data.filter((item) => !item.passed).length;
    const same = diffs.data.length - different;

    content = (
      <div className="grid gap-4">
        <p className="text-sm text-slate-300">
          {diffs.data.length} {diffs.data.length === 1 ? "entrada" : "entradas"}{" "}
          · {same} body igual · {different} body diferente
        </p>
        <p className="text-xs text-slate-400">
          “Body igual/diferente” compara apenas o corpo da resposta; não indica
          status HTTP nem sucesso de negócio.
        </p>
        {steps.status === "error" && (
          <div className="grid justify-items-start gap-3">
            <Message tone="warning">
              Não foi possível carregar os steps; exibindo identificadores no
              lugar de método e path.
            </Message>
            <Button onClick={steps.reload} type="button" variant="secondary">
              Tentar carregar steps novamente
            </Button>
          </div>
        )}
        <ul className="grid gap-3">
          {entries.map((entry) => (
            <DiffCard entry={entry} key={entry.diff.id} mode={run.mode} />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <section aria-label="Resultados da comparação" className="grid gap-4">
      <h2 className="text-lg font-semibold text-white">Resultados</h2>
      {content}
    </section>
  );
}
