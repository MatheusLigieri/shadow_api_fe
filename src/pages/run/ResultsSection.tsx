import { listDiffs, listSteps, type Run } from "../../api";
import { Button } from "../../components/Button";
import { Message } from "../../components/Message";
import { SkeletonList } from "../../components/Skeleton";
import { useRequest } from "../../hooks/useRequest";
import { DiffCard } from "./DiffCard";
import { buildEntries } from "./diffModel";

interface ResultsSectionProps {
  run: Run;
  failed?: boolean;
}

export function ResultsSection({ run, failed = false }: ResultsSectionProps) {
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
      <Message
        action={
          <Button onClick={diffs.reload} type="button">
            Tentar novamente
          </Button>
        }
        tone="error"
      >
        {diffs.error?.message ?? "Não foi possível carregar os resultados."}
      </Message>
    );
  } else if (!diffs.data || diffs.data.length === 0) {
    content = (
      <Message>
        {failed
          ? "Nenhuma comparação foi registrada antes da falha."
          : "A API não retornou entradas de diff para esta run."}
      </Message>
    );
  } else {
    const entries = buildEntries(
      diffs.data,
      steps.status === "success" ? steps.data : null,
    );
    const total = diffs.data.length;
    const different = diffs.data.filter((item) => !item.passed).length;
    const same = total - different;

    content = (
      <>
        <p className="results-summary">
          {`${total} ${total === 1 ? "entrada" : "entradas"} · ${same} com body igual · ${different} com body diferente`}
        </p>
        {failed && (
          <p className="results-note">
            A execução falhou antes de concluir todos os steps; estes são
            apenas os resultados registrados até a falha.
          </p>
        )}
        <p className="results-note">
          “Body igual/diferente” compara apenas o corpo da resposta; não indica
          status HTTP nem sucesso de negócio.
        </p>
        {run.mode === "DUAL" && (
          <p className="results-note">
            Em DUAL, before/after são os lados informados pelo backend; a
            correspondência com as bases A e B ainda não foi confirmada.
          </p>
        )}
        {steps.status === "error" && (
          <Message
            action={
              <Button onClick={steps.reload} type="button" variant="secondary">
                Tentar carregar steps novamente
              </Button>
            }
            title="Steps indisponíveis"
            tone="note"
          >
            Não foi possível carregar os steps; exibindo identificadores no
            lugar de método e path.
          </Message>
        )}
        <ul className="diff-list">
          {entries.map((entry) => (
            <DiffCard
              entry={entry}
              key={entry.diff.id}
              mode={run.mode}
              stepsLoading={steps.status === "loading"}
            />
          ))}
        </ul>
      </>
    );
  }

  return (
    <section aria-label="Resultados da comparação" className="results">
      <h2>Resultados</h2>
      {content}
    </section>
  );
}
