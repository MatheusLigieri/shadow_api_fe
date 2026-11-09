import { useSearchParams } from "react-router-dom";
import { getSuite, listSteps, listSuites } from "../api";
import { Button } from "../components/Button";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SelectField } from "../components/SelectField";
import { SkeletonList } from "../components/Skeleton";
import { useRequest } from "../hooks/useRequest";
import { RunForm } from "./new-run/RunForm";

const surfaceClassName =
  "rounded-2xl border border-white/8 bg-slate-900/70 p-5 shadow-2xl shadow-black/10 sm:p-8";

export function NewRunPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const suiteId = searchParams.get("suiteId")?.trim() ?? "";

  const suite = useRequest(
    (signal) => (suiteId ? getSuite(suiteId, { signal }) : Promise.resolve(null)),
    [suiteId],
  );
  // A contagem é apenas informativa: falha ou carregamento não bloqueiam o submit.
  const steps = useRequest(
    (signal) => (suiteId ? listSteps(suiteId, { signal }) : Promise.resolve([])),
    [suiteId],
  );

  const suiteNotFound = suite.status === "error" && suite.error?.isNotFound === true;
  const needsSelector = !suiteId || suiteNotFound;
  const suites = useRequest(
    (signal) => (needsSelector ? listSuites({ signal }) : Promise.resolve([])),
    [needsSelector],
  );

  function selectSuite(id: string) {
    setSearchParams(id ? { suiteId: id } : {}, { replace: true });
  }

  const header = (
    <PageHeader
      description="Escolha o modo de comparação e as bases para executar uma suite."
      eyebrow="Execução"
      title="Nova run"
    />
  );

  if (needsSelector) {
    const items = suites.data ?? [];

    return (
      <>
        {header}
        <section
          aria-label="Configuração da execução"
          className={`${surfaceClassName} grid gap-4`}
        >
          {suiteNotFound && (
            <Message tone="error">
              Suite não encontrada. Selecione uma suite válida para continuar.
            </Message>
          )}

          {suites.status === "loading" && (
            <SkeletonList label="Carregando suites..." rows={1} />
          )}

          {suites.status === "error" && (
            <div className="grid justify-items-start gap-4">
              <Message tone="error">
                {suites.error?.message ?? "Não foi possível carregar as suites."}
              </Message>
              <Button onClick={suites.reload} type="button" variant="secondary">
                Tentar novamente
              </Button>
            </div>
          )}

          {suites.status === "success" && items.length === 0 && (
            <div className="grid justify-items-start gap-4">
              <Message>
                Ainda não há suites. Crie uma suite antes de iniciar uma run.
              </Message>
              <Button to="/suites">Ir para suites</Button>
            </div>
          )}

          {suites.status === "success" && items.length > 0 && (
            <SelectField
              label="Suite"
              onChange={(event) => selectSuite(event.target.value)}
              value=""
            >
              <option value="">Selecione uma suite</option>
              {items.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </SelectField>
          )}
        </section>
      </>
    );
  }

  return (
    <>
      {header}
      <section
        aria-label="Configuração da execução"
        className={surfaceClassName}
      >
        {suite.status === "loading" && (
          <SkeletonList label="Carregando suite..." rows={2} />
        )}

        {suite.status === "error" && (
          <div className="grid justify-items-start gap-4">
            <Message tone="error">
              {suite.error?.message ?? "Não foi possível carregar a suite."}
            </Message>
            <div className="flex flex-wrap gap-3">
              <Button onClick={suite.reload} type="button">
                Tentar novamente
              </Button>
              <Button to="/suites" variant="secondary">
                Voltar para suites
              </Button>
            </div>
          </div>
        )}

        {suite.status === "success" && suite.data && (
          <RunForm
            key={suite.data.id}
            stepCount={
              steps.status === "success" ? (steps.data ?? []).length : null
            }
            suiteId={suite.data.id}
            suiteName={suite.data.name}
          />
        )}
      </section>
    </>
  );
}
