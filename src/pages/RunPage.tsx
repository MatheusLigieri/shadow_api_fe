import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Cluster, Notice, Tarja, type TarjaProps } from "flyer-react";
import { continueSingle, getRun, type Run } from "../api";
import { Button } from "../components/Button";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";
import { ResultsSection } from "./run/ResultsSection";
import { RunId } from "./run/RunId";

function isCompleteRun(value: Run, expectedId: string): boolean {
  return (
    value.id === expectedId &&
    typeof value.suite_id === "string" &&
    (value.mode === "DUAL" || value.mode === "SINGLE") &&
    (value.status === "RUNNING" ||
      value.status === "WAITING_USER" ||
      value.status === "COMPLETED" ||
      value.status === "FAILED") &&
    typeof value.created_at === "string"
  );
}

function isFinished(run: Run): boolean {
  return run.status === "COMPLETED" || run.status === "FAILED";
}

function formatCreatedAt(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function statusLabel(run: Run): string {
  if (run.status === "RUNNING") return "Em andamento";
  if (run.status === "WAITING_USER") return "Aguardando intervenção";
  if (run.status === "FAILED") return "Falhou";
  return "Concluída";
}

function statusTarja(run: Run): TarjaProps["variant"] {
  if (run.status === "RUNNING") return "outline";
  if (run.status === "WAITING_USER") return "accent";
  return "ink";
}

const goToSuites = (
  <Button to="/suites" variant="secondary">
    Ir para suites
  </Button>
);

export function RunPage() {
  const { runId = "" } = useParams();
  const request = useRequest((signal) => getRun(runId, { signal }), [runId]);
  const [run, setRun] = useState<Run | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [refreshInvalid, setRefreshInvalid] = useState(false);
  const [continueInvalid, setContinueInvalid] = useState(false);
  const refresh = useSubmit((signal: AbortSignal) =>
    getRun(runId, { signal }),
  );
  const continuation = useSubmit((signal: AbortSignal) =>
    continueSingle(runId, { signal }),
  );

  useEffect(() => {
    setRun(null);
    setRefreshError(null);
    setRefreshInvalid(false);
    setContinueInvalid(false);
  }, [runId]);

  useEffect(() => {
    if (request.status === "success" && request.data) {
      if (isCompleteRun(request.data, runId)) {
        setRun(request.data);
        setRefreshError(null);
        setRefreshInvalid(false);
      } else {
        setRefreshInvalid(true);
      }
    }
  }, [request.status, request.data, runId]);

  async function refreshRun() {
    setRefreshError(null);
    setRefreshInvalid(false);
    const updated = await refresh.submit();

    if (!updated) {
      setRefreshError("Não foi possível atualizar o status.");
      return;
    }
    if (!isCompleteRun(updated, runId)) {
      setRefreshInvalid(true);
      return;
    }
    setRun(updated);
  }

  async function continueRun() {
    setContinueInvalid(false);
    const updated = await continuation.submit();

    if (!updated) {
      return;
    }
    if (!isCompleteRun(updated, runId) || !isFinished(updated)) {
      setContinueInvalid(true);
      return;
    }
    setRun(updated);
    setRefreshError(null);
  }

  const displayedRun = run?.id === runId ? run : null;

  if (request.status === "loading" && !displayedRun) {
    return (
      <>
        <PageHeader
          description="Carregando os dados da execução."
          title="Run"
        />
        <section aria-label="Estado da execução" className="surface">
          <SkeletonList label="Carregando execução..." rows={2} />
        </section>
      </>
    );
  }

  if (request.status === "error" && !displayedRun) {
    const notFound = request.error?.isNotFound === true;
    return (
      <>
        <PageHeader
          description={
            notFound
              ? "Não encontramos uma execução com este identificador."
              : "Não foi possível carregar os dados da execução."
          }
          title={notFound ? "Run não encontrada" : "Erro ao carregar run"}
        />
        <section className="surface">
          {!notFound && (
            <Message
              action={
                <Button
                  onClick={request.reload}
                  type="button"
                  variant="secondary"
                >
                  Tentar novamente
                </Button>
              }
              tone="error"
            >
              {request.error?.message ?? "Não foi possível carregar a run."}
            </Message>
          )}
          <Cluster className="surface__foot">{goToSuites}</Cluster>
        </section>
      </>
    );
  }

  if (refreshInvalid && !displayedRun) {
    return (
      <>
        <PageHeader
          description="O serviço não retornou os dados esperados para esta execução."
          title="Resposta inesperada"
        />
        <section className="surface">
          <Message
            action={
              <Button onClick={request.reload} type="button" variant="secondary">
                Tentar novamente
              </Button>
            }
            tone="error"
          >
            Não foi possível confirmar o estado da run. Tente novamente.
          </Message>
          <Cluster className="surface__foot">{goToSuites}</Cluster>
        </section>
      </>
    );
  }

  if (!displayedRun) {
    return null;
  }

  const isWaiting =
    displayedRun.mode === "SINGLE" && displayedRun.status === "WAITING_USER";
  const isUnexpectedWaiting =
    displayedRun.mode === "DUAL" && displayedRun.status === "WAITING_USER";
  const canRefresh = displayedRun.status === "RUNNING";
  const suitePath = `/suites/${encodeURIComponent(displayedRun.suite_id)}`;

  return (
    <>
      <PageHeader
        description="Acompanhe o estado da execução."
        meta={
          <>
            <Tarja variant={statusTarja(displayedRun)}>
              {statusLabel(displayedRun)}
            </Tarja>
            <RunId id={displayedRun.id} />
          </>
        }
        title={`Run ${displayedRun.mode}`}
      />

      <section aria-label="Estado da execução" className="surface">
        <div className="surface__head">
          <h2>Detalhes da run</h2>
          {canRefresh && (
            <Button
              disabled={refresh.pending}
              onClick={refreshRun}
              type="button"
              variant="secondary"
            >
              {refresh.pending ? "Atualizando..." : "Atualizar status"}
            </Button>
          )}
        </div>

        <dl className="meta-grid">
          <div className="meta-grid__half">
            <dt>Modo</dt>
            <dd>{displayedRun.mode}</dd>
          </div>
          <div className="meta-grid__half">
            <dt>Estado</dt>
            <dd>{statusLabel(displayedRun)}</dd>
          </div>
          <div>
            <dt>Suite</dt>
            <dd>
              <Link className="mono" to={suitePath}>
                {displayedRun.suite_id}
              </Link>
            </dd>
          </div>
          <div>
            <dt>Criada em</dt>
            <dd>{formatCreatedAt(displayedRun.created_at)}</dd>
          </div>
          {displayedRun.mode === "DUAL" ? (
            <>
              <div className="meta-grid__half">
                <dt>Base A</dt>
                <dd className="mono">{displayedRun.base_a || "—"}</dd>
              </div>
              <div className="meta-grid__half">
                <dt>Base B</dt>
                <dd className="mono">{displayedRun.base_b || "—"}</dd>
              </div>
            </>
          ) : (
            <div className="meta-grid__wide">
              <dt>Base</dt>
              <dd className="mono">{displayedRun.base_single || "—"}</dd>
            </div>
          )}
        </dl>

        {refreshError && (
          <Message tone="error">
            {refresh.error?.message ?? refreshError} O último estado conhecido
            permanece visível.
          </Message>
        )}
        {refreshInvalid && (
          <Message tone="error">
            O serviço retornou uma resposta inesperada. O último estado
            conhecido permanece visível.
          </Message>
        )}

        {canRefresh && (
          <Message live>
            Esta execução ainda está em andamento. Atualize o status quando
            quiser consultar novamente.
          </Message>
        )}

        {isUnexpectedWaiting && (
          <Message title="Estado não previsto" tone="note">
            O serviço informou um estado não previsto para uma run DUAL. Não há
            ação disponível nesta tela.
          </Message>
        )}

        {isWaiting && (
          <>
            <Message title="Intervenção externa" tone="note">
              Execute a intervenção necessária fora do Shadow API. Quando
              estiver concluída, continue para comparar o estado AFTER com o
              BEFORE.
            </Message>
            {continuation.error && (
              <Message tone="error">
                {continuation.error.message} A run continua aguardando
                intervenção; você pode tentar novamente.
              </Message>
            )}
            {continueInvalid && (
              <Message tone="error">
                O serviço retornou uma resposta inesperada ao continuar a run.
                O estado WAITING_USER foi mantido; tente novamente.
              </Message>
            )}
            {continuation.pending && (
              <Message live>
                Continuando a execução e comparando os estados...
              </Message>
            )}
            <div>
              <Button
                disabled={continuation.pending}
                onClick={continueRun}
                type="button"
              >
                {continuation.pending
                  ? "Continuando..."
                  : "Continuar e comparar AFTER"}
              </Button>
            </div>
          </>
        )}

        {displayedRun.status === "FAILED" && (
          <Notice role="alert" title="Execução falhou" tone="laser">
            <p>
              A execução foi interrompida por uma falha. Os resultados abaixo,
              se houver, são parciais.
            </p>
            {typeof displayedRun.error === "string" && displayedRun.error && (
              <>
                <p>Detalhe técnico informado pelo serviço:</p>
                <pre className="run-error mono">{displayedRun.error}</pre>
              </>
            )}
          </Notice>
        )}

        {isFinished(displayedRun) && (
          <ResultsSection
            failed={displayedRun.status === "FAILED"}
            key={displayedRun.id}
            run={displayedRun}
          />
        )}

        <Cluster className="surface__foot">
          <Button to={suitePath} variant="secondary">
            Voltar para a suite
          </Button>
          {goToSuites}
        </Cluster>
      </section>
    </>
  );
}
