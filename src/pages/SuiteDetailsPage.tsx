import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  deleteStep,
  getSuite,
  listSteps,
  updateStep,
  type Step,
} from "../api";
import { Cluster } from "flyer-react";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { toApiRequestError, useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";
import { StepForm } from "./suite-details/StepForm";
import { sortSteps, stepToInput } from "./suite-details/stepFormModel";

type FormState =
  | { mode: "closed" }
  | { mode: "new" }
  | { mode: "edit"; step: Step };

export function SuiteDetailsPage() {
  const { suiteId = "" } = useParams();
  const suite = useRequest((signal) => getSuite(suiteId, { signal }), [suiteId]);
  const stepsRequest = useRequest(
    (signal) => listSteps(suiteId, { signal }),
    [suiteId],
  );
  const [steps, setSteps] = useState<Step[]>([]);
  const [form, setForm] = useState<FormState>({ mode: "closed" });
  const [removing, setRemoving] = useState<Step | null>(null);
  const [reorderBusy, setReorderBusy] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  // Retorna true em sucesso (204) para distinguir de falha (undefined).
  const remove = useSubmit(async (id: string, signal: AbortSignal) => {
    await deleteStep(id, { signal });
    return true;
  });

  useEffect(() => {
    if (stepsRequest.status === "success") {
      setSteps(stepsRequest.data ?? []);
    }
  }, [stepsRequest.status, stepsRequest.data]);

  useEffect(() => {
    setForm({ mode: "closed" });
    setRemoving(null);
    setListError(null);
  }, [suiteId]);

  const sorted = sortSteps(steps);

  function upsert(saved: Step) {
    setSteps((current) =>
      current.some((step) => step.id === saved.id)
        ? current.map((step) => (step.id === saved.id ? saved : step))
        : [...current, saved],
    );
    setForm({ mode: "closed" });
    setListError(null);
  }

  async function handleConfirmRemove() {
    const target = removing;
    if (!target) {
      return;
    }
    if (await remove.submit(target.id)) {
      setSteps((current) => current.filter((step) => step.id !== target.id));
      if (form.mode === "edit" && form.step.id === target.id) {
        setForm({ mode: "closed" });
      }
      setRemoving(null);
      setListError(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const moved = sorted[index];
    const neighbor = sorted[index + direction];
    if (!moved || !neighbor || reorderBusy) {
      return;
    }

    // Posições iguais não podem ser trocadas; renumera só os dois envolvidos.
    let movedPosition = neighbor.position;
    let neighborPosition = moved.position;
    if (moved.position === neighbor.position) {
      movedPosition = direction === -1 ? moved.position : moved.position + 1;
      neighborPosition =
        direction === -1 ? neighbor.position + 1 : neighbor.position;
    }

    setReorderBusy(true);
    setListError(null);
    let first: Step | null = null;
    try {
      first = await updateStep(moved.id, stepToInput(moved, movedPosition));
      const second = await updateStep(
        neighbor.id,
        stepToInput(neighbor, neighborPosition),
      );
      const saved = [first, second];
      setSteps((current) =>
        current.map((step) => saved.find((s) => s.id === step.id) ?? step),
      );
    } catch (error) {
      const partial = first !== null;
      setListError(
        toApiRequestError(error).message +
          (partial
            ? " A reordenação ficou incompleta; a lista foi recarregada."
            : ""),
      );
      if (partial) {
        stepsRequest.reload();
      }
    } finally {
      setReorderBusy(false);
    }
  }

  if (suite.status === "loading") {
    return (
      <>
        <PageHeader description="Carregando os dados da suite." title="Suite" />
        <section className="surface">
          <SkeletonList label="Carregando suite..." rows={2} />
        </section>
      </>
    );
  }

  if (suite.status === "error") {
    const notFound = suite.error?.isNotFound === true;
    return (
      <>
        <PageHeader
          description={
            notFound
              ? "Não encontramos uma suite com este identificador."
              : "Não foi possível carregar os dados da suite."
          }
          title={notFound ? "Suite não encontrada" : "Erro ao carregar suite"}
        />
        <section className="surface">
          {!notFound && (
            <Message
              action={
                <Button onClick={suite.reload} type="button" variant="secondary">
                  Tentar novamente
                </Button>
              }
              tone="error"
            >
              {suite.error?.message ?? "Não foi possível carregar a suite."}
            </Message>
          )}
          <Cluster className="surface__foot">
            <Button to="/suites" variant="secondary">
              Voltar para suites
            </Button>
          </Cluster>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        description="Revise as chamadas em ordem e prepare a suite para execução."
        title={suite.data?.name ?? "Suite"}
      />

      <section aria-label="Steps da suite" className="surface">
        <div className="surface__head">
          <h2>Steps</h2>
          <Cluster>
            <Button
              to={`/runs/new?suiteId=${encodeURIComponent(suiteId)}`}
              variant="secondary"
            >
              Executar suite
            </Button>
            {stepsRequest.status === "success" && form.mode === "closed" && (
              <Button onClick={() => setForm({ mode: "new" })} type="button">
                Adicionar step
              </Button>
            )}
          </Cluster>
        </div>

        {stepsRequest.status === "loading" && (
          <SkeletonList label="Carregando steps..." />
        )}

        {stepsRequest.status === "error" && (
          <Message
            action={
              <Button
                onClick={stepsRequest.reload}
                type="button"
                variant="secondary"
              >
                Tentar novamente
              </Button>
            }
            tone="error"
          >
            {stepsRequest.error?.message ??
              "Não foi possível carregar os steps."}
          </Message>
        )}

        {stepsRequest.status === "success" && (
          <div className="stack">
            {listError && <Message tone="error">{listError}</Message>}

            {form.mode !== "closed" && (
              <StepForm
                editing={form.mode === "edit" ? form.step : null}
                key={form.mode === "edit" ? form.step.id : "new"}
                onCancel={() => setForm({ mode: "closed" })}
                onSaved={upsert}
                steps={steps}
                suiteId={suiteId}
              />
            )}

            {sorted.length === 0 ? (
              <Message>
                Esta suite ainda não tem steps. Use “Adicionar step” para criar o
                primeiro.
              </Message>
            ) : (
              <ol className="item-list">
                {sorted.map((step, index) => {
                  const name = `${step.method} ${step.path}`;
                  return (
                    <li className="item-box step-row" key={step.id}>
                      <span className="step-row__position">
                        Posição {step.position}
                      </span>
                      <h3 className="step-row__title">
                        <span className="method">{step.method}</span>
                        <span className="mono break-any">{step.path}</span>
                      </h3>
                      <Cluster className="step-row__actions">
                        <Button
                          aria-label={`Subir step ${name}`}
                          disabled={index === 0 || reorderBusy}
                          onClick={() => move(index, -1)}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          Subir
                        </Button>
                        <Button
                          aria-label={`Descer step ${name}`}
                          disabled={index === sorted.length - 1 || reorderBusy}
                          onClick={() => move(index, 1)}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          Descer
                        </Button>
                        <Button
                          aria-label={`Editar step ${name}`}
                          onClick={() => setForm({ mode: "edit", step })}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          Editar
                        </Button>
                        <Button
                          aria-label={`Remover step ${name}`}
                          onClick={() => {
                            remove.clearError();
                            setRemoving(step);
                          }}
                          size="sm"
                          type="button"
                          variant="secondary"
                        >
                          Remover
                        </Button>
                      </Cluster>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </section>

      {removing && (
        <ConfirmDialog
          confirmLabel="Remover step"
          error={remove.error?.message}
          onCancel={() => setRemoving(null)}
          onConfirm={handleConfirmRemove}
          pending={remove.pending}
          title="Remover step?"
        >
          <p>
            <span className="method">{removing.method}</span>{" "}
            <span className="mono break-any">{removing.path}</span> (posição{" "}
            {removing.position})
          </p>
          <p>Esta ação não tem desfazer.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
