import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { continueSingle, getRun, type Run } from "../api";
import { Button } from "../components/Button";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";
import { ResultsSection } from "./run/ResultsSection";

const surfaceClassName =
  "rounded-2xl border border-white/8 bg-slate-900/70 p-5 shadow-2xl shadow-black/10 sm:p-8";

function isCompleteRun(value: Run, expectedId: string): boolean {
  return (
    value.id === expectedId &&
    typeof value.suite_id === "string" &&
    (value.mode === "DUAL" || value.mode === "SINGLE") &&
    (value.status === "RUNNING" ||
      value.status === "WAITING_USER" ||
      value.status === "COMPLETED") &&
    typeof value.created_at === "string"
  );
}

function formatCreatedAt(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function statusLabel(run: Run): string {
  if (run.status === "RUNNING") return "Em andamento";
  if (run.status === "WAITING_USER") return "Aguardando intervenção";
  return "Concluída";
}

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
    if (!isCompleteRun(updated, runId) || updated.status !== "COMPLETED") {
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
          eyebrow="Execução"
          title="Run"
        />
        <section
          aria-label="Estado da execução"
          className={surfaceClassName}
        >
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
          eyebrow="Execução"
          title={notFound ? "Run não encontrada" : "Erro ao carregar run"}
        />
        <section className={`${surfaceClassName} grid justify-items-start gap-4`}>
          {!notFound && (
            <Message tone="error">
              {request.error?.message ?? "Não foi possível carregar a run."}
            </Message>
          )}
          <div className="flex flex-wrap gap-3">
            {!notFound && (
              <Button onClick={request.reload} type="button">
                Tentar novamente
              </Button>
            )}
            <Button to="/suites" variant="secondary">
              Ir para suites
            </Button>
          </div>
        </section>
      </>
    );
  }

  if (refreshInvalid && !displayedRun) {
    return (
      <>
        <PageHeader
          description="O serviço não retornou os dados esperados para esta execução."
          eyebrow="Execução"
          title="Resposta inesperada"
        />
        <section className={`${surfaceClassName} grid justify-items-start gap-4`}>
          <Message tone="error">
            Não foi possível confirmar o estado da run. Tente novamente.
          </Message>
          <div className="flex flex-wrap gap-3">
            <Button onClick={request.reload} type="button">
              Tentar novamente
            </Button>
            <Button to="/suites" variant="secondary">
              Ir para suites
            </Button>
          </div>
        </section>
      </>
    );
  }

  if (!displayedRun) {
    return null;
  }

  const isWaiting =
    displayedRun.mode === "SINGLE" && displayedRun.status === "WAITING_USER";
  const canRefresh = displayedRun.status === "RUNNING";

  return (
    <>
      <PageHeader
        description="Acompanhe o estado da execução."
        eyebrow={
          displayedRun.mode === "DUAL" ? "Comparação DUAL" : "Execução SINGLE"
        }
        title={statusLabel(displayedRun)}
      />

      <section
        aria-label="Estado da execução"
        className={`${surfaceClassName} grid gap-6`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Detalhes da run</h2>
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

        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Modo
            </dt>
            <dd className="mt-1 font-medium text-slate-100">
              {displayedRun.mode}
            </dd>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Estado
            </dt>
            <dd className="mt-1 font-medium text-slate-100">
              {statusLabel(displayedRun)}
            </dd>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Suite
            </dt>
            <dd className="mt-1">
              <Link
                className="inline-flex min-h-11 min-w-11 items-center break-all font-mono text-sm text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
                to={`/suites/${encodeURIComponent(displayedRun.suite_id)}`}
              >
                {displayedRun.suite_id}
              </Link>
            </dd>
          </div>
          <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Criada em
            </dt>
            <dd className="mt-1 text-sm text-slate-100">
              {formatCreatedAt(displayedRun.created_at)}
            </dd>
          </div>
          {displayedRun.mode === "DUAL" ? (
            <>
              <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Base A
                </dt>
                <dd className="mt-1 break-all text-sm text-slate-100">
                  {displayedRun.base_a || "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Base B
                </dt>
                <dd className="mt-1 break-all text-sm text-slate-100">
                  {displayedRun.base_b || "—"}
                </dd>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-white/8 bg-slate-950/40 p-4 sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Base
              </dt>
              <dd className="mt-1 break-all text-sm text-slate-100">
                {displayedRun.base_single || "—"}
              </dd>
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
          <Message>
            Esta execução ainda está em andamento. Atualize o status quando
            quiser consultar novamente.
          </Message>
        )}

        {isWaiting && (
          <div className="grid gap-4">
            <Message tone="warning">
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
              <Message>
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
          </div>
        )}

        {displayedRun.status === "COMPLETED" && (
          <ResultsSection key={displayedRun.id} run={displayedRun} />
        )}

        <div>
          <Button to="/suites" variant="secondary">
            Ir para suites
          </Button>
        </div>
      </section>
    </>
  );
}
