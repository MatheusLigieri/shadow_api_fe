import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Cluster } from "flyer-react";
import { createSuite, listSuites } from "../api";
import { Button } from "../components/Button";
import { Message } from "../components/Message";
import { PageHeader } from "../components/PageHeader";
import { SkeletonList } from "../components/Skeleton";
import { TextField } from "../components/TextField";
import { useRequest } from "../hooks/useRequest";
import { useSubmit } from "../hooks/useSubmit";

function readSuiteNotice(state: unknown): string | null {
  if (
    typeof state === "object" &&
    state !== null &&
    "suiteNotice" in state &&
    typeof state.suiteNotice === "string"
  ) {
    return state.suiteNotice;
  }
  return null;
}

const INVALID_CREATE_RESPONSE =
  "O serviço retornou uma resposta inesperada ao criar a suite. Tente novamente.";

export function SuitesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [suiteNotice] = useState(() => readSuiteNotice(location.state));
  const suites = useRequest((signal) => listSuites({ signal }));
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState("");
  const [validationError, setValidationError] = useState<string>();
  const [invalidResponse, setInvalidResponse] = useState(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const create = useSubmit((trimmedName: string, signal: AbortSignal) =>
    createSuite(trimmedName, { signal }),
  );

  // Limpa o aviso do histórico para ele não voltar ao recarregar a página.
  useEffect(() => {
    if (readSuiteNotice(location.state)) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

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
        title="Suites"
      />

      {formOpen && (
        <section aria-label="Nova suite" className="surface">
          <form className="stack" noValidate onSubmit={handleSubmit}>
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
            <Cluster>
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
            </Cluster>
          </form>
        </section>
      )}

      <section aria-label="Lista de suites" className="surface">
        <div className="surface__head">
          <h2>Suas suites</h2>
          {!formOpen && (
            <Button onClick={() => setFormOpen(true)} type="button">
              Nova suite
            </Button>
          )}
        </div>

        {suiteNotice && <Message live>{suiteNotice}</Message>}

        {suites.status === "loading" && (
          <SkeletonList label="Carregando suites..." />
        )}

        {suites.status === "error" && (
          <Message
            action={
              <Button onClick={suites.reload} type="button" variant="secondary">
                Tentar novamente
              </Button>
            }
            tone="error"
          >
            {suites.error?.message ?? "Não foi possível carregar as suites."}
          </Message>
        )}

        {suites.status === "success" && items.length === 0 && (
          <Message>
            Ainda não há suites. Use “Nova suite” para criar a primeira.
          </Message>
        )}

        {suites.status === "success" && items.length > 0 && (
          <ol className="item-list">
            {items.map((suite) => (
              <li className="item-box suite-row" key={suite.id}>
                <h3 className="suite-row__name">{suite.name}</h3>
                <Link
                  aria-label={`Abrir suite ${suite.name}`}
                  className="link-btn"
                  to={`/suites/${encodeURIComponent(suite.id)}`}
                >
                  Abrir
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>
    </>
  );
}
