import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createSuite, listSuites } from "../api";
import { Button } from "../components/Button";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { TextField } from "../components/TextField";
import { useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";

const surfaceClassName =
  "rounded-2xl border border-white/8 bg-slate-900/70 p-5 shadow-2xl shadow-black/10 sm:p-8";

const INVALID_CREATE_RESPONSE =
  "O serviço retornou uma resposta inesperada ao criar a suite. Tente novamente.";

export function SuitesPage() {
  const navigate = useNavigate();
  const suites = useRequest((signal) => listSuites({ signal }));
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [validationError, setValidationError] = useState<string>();
  const [invalidResponse, setInvalidResponse] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const create = useSubmit((trimmedName: string, signal: AbortSignal) =>
    createSuite(trimmedName, { signal }),
  );

  useEffect(() => {
    if (formOpen) {
      nameInputRef.current?.focus();
    }
  }, [formOpen]);

  function closeForm() {
    setFormOpen(false);
    setName("");
    setValidationError(undefined);
    setInvalidResponse(false);
    create.clearError();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setValidationError("Informe o nome da suite.");
      nameInputRef.current?.focus();
      return;
    }

    setValidationError(undefined);
    setInvalidResponse(false);
    const suite = await create.submit(trimmedName);

    if (!suite) {
      return;
    }

    if (typeof suite.id !== "string" || !suite.id) {
      setInvalidResponse(true);
      return;
    }

    navigate(`/suites/${encodeURIComponent(suite.id)}`);
  }

  const items = suites.data ?? [];
  const createErrorMessage = invalidResponse
    ? INVALID_CREATE_RESPONSE
    : create.error?.message;

  return (
    <>
      <PageHeader
        description="Cada suite reúne chamadas relacionadas para comparar o comportamento de uma API."
        eyebrow="Workspace"
        title="Suites"
      />

      {formOpen && (
        <section aria-label="Nova suite" className={`${surfaceClassName} mb-6`}>
          <form className="grid gap-4" noValidate onSubmit={handleSubmit}>
            <TextField
              autoComplete="off"
              error={validationError}
              label="Nome da suite"
              onChange={(event) => {
                setName(event.target.value);
                setValidationError(undefined);
              }}
              placeholder="Ex.: Checkout"
              ref={nameInputRef}
              value={name}
            />
            {createErrorMessage && (
              <Message tone="error">{createErrorMessage}</Message>
            )}
            <div className="flex flex-wrap gap-3">
              <Button disabled={create.pending} type="submit">
                {create.pending ? "Criando..." : "Criar suite"}
              </Button>
              <Button
                disabled={create.pending}
                onClick={closeForm}
                type="button"
                variant="secondary"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </section>
      )}

      <section aria-label="Lista de suites" className={surfaceClassName}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-white">Suas suites</h2>
          {!formOpen && (
            <Button onClick={() => setFormOpen(true)} type="button">
              Nova suite
            </Button>
          )}
        </div>

        {suites.status === "loading" && (
          <SkeletonList label="Carregando suites..." />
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
            <Message>Ainda não há suites. Crie a primeira para começar.</Message>
            {!formOpen && (
              <Button onClick={() => setFormOpen(true)} type="button">
                Nova suite
              </Button>
            )}
          </div>
        )}

        {suites.status === "success" && items.length > 0 && (
          <ul className="grid gap-3">
            {items.map((suite) => (
              <li
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-slate-950/40 px-4 py-3"
                key={suite.id}
              >
                <span className="min-w-0 flex-1 font-medium text-slate-100 [overflow-wrap:anywhere]">
                  {suite.name}
                </span>
                <Link
                  aria-label={`Abrir suite ${suite.name}`}
                  className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-cyan-200 hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200"
                  to={`/suites/${encodeURIComponent(suite.id)}`}
                >
                  Abrir
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
