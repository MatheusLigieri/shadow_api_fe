import type { MouseEvent } from "react";
import { listDiffs, listSteps, type Run } from "../../api";
import { Button } from "../../components/Button";
import { Message } from "../../components/Message";
import { SkeletonList } from "../../components/Skeleton";
import { useRequest } from "../../hooks/useRequest";
import { CompareFlags, DiffCard, EntryTitle } from "./DiffCard";
import {
  buildEntries,
  entryAnchor,
  hasComparison,
  hasHeaders,
  resolveComparison,
  statusCodes,
  stepPassed,
} from "./diffModel";

interface ResultsSectionProps {
  run: Run;
  failed?: boolean;
}

function count(value: number, singular: string, plural: string) {
  return `${value} ${value === 1 ? singular : plural}`;
}

function goToCard(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  target.closest("li")?.scrollIntoView?.({ block: "start" });
  target.focus({ preventScroll: true });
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
    const items = entries.map((entry) => {
      const parts = resolveComparison(entry.diff);
      return { entry, parts, passed: stepPassed(entry.diff, parts) };
    });
    const total = items.length;
    const passed = items.filter((item) => item.passed).length;
    const anyComparison = items.some((item) => hasComparison(item.entry.diff));
    const breakdown = (
      [
        ["Status diferente", "status"],
        ["Headers diferentes", "headers"],
        ["Body diferente", "body"],
      ] as const
    )
      .map(([label, key]) => [
        label,
        items.filter((item) => item.parts[key] === "diff").length,
      ] as const)
      .filter(([, value]) => value > 0)
      .map(([label, value]) => `${label} em ${count(value, "step", "steps")}`)
      .join(" · ");
    const showHeadersNote = items.some((item) => hasHeaders(item.entry.diff));
    const stepsLoading = steps.status === "loading";

    content = (
      <>
        <p className="results-summary">
          {anyComparison
            ? `${count(total, "step", "steps")} · ${passed} com status e body iguais · ${total - passed} com status ou body diferente`
            : `${count(total, "entrada", "entradas")} · ${passed} com body igual · ${total - passed} com body diferente`}
        </p>
        {anyComparison && breakdown && (
          <p className="results-summary">{breakdown}</p>
        )}
        {failed && (
          <p className="results-note">
            A execução falhou antes de concluir todos os steps; estes são
            apenas os resultados registrados até a falha.
          </p>
        )}
        <p className="results-note">
          {anyComparison
            ? "Um step passa quando status e body são iguais. Diferenças só de headers aparecem, mas não reprovam. Diferença é evidência, não defeito."
            : "Este serviço não informou a comparação de status e headers; “Body igual/diferente” compara apenas o corpo da resposta."}
        </p>
        {showHeadersNote && (
          <p className="results-note">
            Alguns headers (como Date e Content-Length) são ignorados pela
            configuração do serviço e não aparecem como diferença.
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
        <nav aria-label="Índice dos resultados">
          <ol className="results-index">
            {items.map(({ entry, parts }) => {
              const anchor = entryAnchor(entry);
              return (
                <li key={entry.diff.id}>
                  <a
                    className="link-btn results-index__link"
                    href={`#${anchor}`}
                    onClick={(event) => goToCard(event, anchor)}
                  >
                    <span>
                      <EntryTitle entry={entry} stepsLoading={stepsLoading} />
                    </span>
                  </a>
                  <CompareFlags
                    codes={statusCodes(entry.diff)}
                    compact
                    parts={parts}
                  />
                </li>
              );
            })}
          </ol>
        </nav>
        <ul className="diff-list">
          {entries.map((entry) => (
            <DiffCard
              entry={entry}
              key={entry.diff.id}
              mode={run.mode}
              stepsLoading={stepsLoading}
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
