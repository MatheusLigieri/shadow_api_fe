import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  deleteStep,
  getSuite,
  listSteps,
  updateStep,
  type Step,
} from "../api";
import { Button } from "../components/Button";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { toApiRequestError, useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";
import { StepForm } from "./suite-details/StepForm";
import { sortSteps, stepToInput } from "./suite-details/stepFormModel";

const surfaceClassName =
  "rounded-2xl border border-white/8 bg-slate-900/70 p-5 shadow-2xl shadow-black/10 sm:p-8";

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
        <PageHeader
          description="Carregando os dados da suite."
          eyebrow="Suite"
          title="Suite"
        />
        <section className={surfaceClassName}>
          <SkeletonList label="Carregando suite..." />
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
          eyebrow="Suite"
          title={notFound ? "Suite não encontrada" : "Erro ao carregar suite"}
        />
        <section className={`${surfaceClassName} grid justify-items-start gap-4`}>
          {!notFound && (
            <Message tone="error">
              {suite.error?.message ?? "Não foi possível carregar a suite."}
            </Message>
          )}
          <div className="flex flex-wrap gap-3">
            {!notFound && (
              <Button onClick={suite.reload} type="button">
                Tentar novamente
              </Button>
            )}
            <Button to="/suites" variant="secondary">
              Voltar para suites
            </Button>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        description="Revise as chamadas em ordem e prepare a suite para execução."
        eyebrow="Suite"
        title={suite.data?.name ?? "Suite"}
      />

      <section aria-label="Steps da suite" className={surfaceClassName}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Steps</h2>
          <div className="flex flex-wrap gap-3">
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
          </div>
        </div>

        {stepsRequest.status === "loading" && (
          <SkeletonList label="Carregando steps..." />
        )}

        {stepsRequest.status === "error" && (
          <div className="grid justify-items-start gap-4">
            <Message tone="error">
              {stepsRequest.error?.message ??
                "Não foi possível carregar os steps."}
            </Message>
            <Button
              onClick={stepsRequest.reload}
              type="button"
              variant="secondary"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        {stepsRequest.status === "success" && (
          <div className="grid gap-4">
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
              <Message>Esta suite ainda não tem steps. Adicione o primeiro.</Message>
            ) : (
              <ol className="grid gap-3">
                {sorted.map((step, index) => {
                  const name = `${step.method} ${step.path}`;
                  return (
                    <li
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-white/8 bg-slate-950/40 px-4 py-3"
                      key={step.id}
                    >
                      <span className="w-8 text-sm text-slate-400" title="Posição">
                        {step.position}
                      </span>
                      <span className="w-20 text-sm font-semibold text-cyan-200">
                        {step.method}
                      </span>
                      <span className="min-w-0 flex-1 break-all font-mono text-sm text-slate-100">
                        {step.path}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          aria-label={`Subir step ${name}`}
                          className="px-3"
                          disabled={index === 0 || reorderBusy}
                          onClick={() => move(index, -1)}
                          type="button"
                          variant="secondary"
                        >
                          Subir
                        </Button>
                        <Button
                          aria-label={`Descer step ${name}`}
                          className="px-3"
                          disabled={index === sorted.length - 1 || reorderBusy}
                          onClick={() => move(index, 1)}
                          type="button"
                          variant="secondary"
                        >
                          Descer
                        </Button>
                        <Button
                          aria-label={`Editar step ${name}`}
                          className="px-3"
                          onClick={() => setForm({ mode: "edit", step })}
                          type="button"
                          variant="secondary"
                        >
                          Editar
                        </Button>
                        <Button
                          aria-label={`Remover step ${name}`}
                          className="px-3"
                          onClick={() => {
                            remove.clearError();
                            setRemoving(step);
                          }}
                          type="button"
                          variant="secondary"
                        >
                          Remover
                        </Button>
                      </div>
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
            <span className="font-semibold text-cyan-200">{removing.method}</span>{" "}
            <span className="break-all font-mono">{removing.path}</span> (posição{" "}
            {removing.position})
          </p>
          <p>Esta ação não tem desfazer.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
