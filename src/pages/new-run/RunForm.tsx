import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { startDual, startSingle, type Run } from "../../api";
import { Button } from "../../components/Button";
import { Message } from "../../components/Message";
import { ModeSelector } from "../../components/ModeSelector";
import { TextField } from "../../components/TextField";
import { useSubmit } from "../../hooks/useSubmit";
import {
  EMPTY_VALUES,
  toDualInput,
  toSingleInput,
  validateRunForm,
  type RunFormErrors,
  type RunFormValues,
} from "./runFormModel";

interface RunFormProps {
  suiteId: string;
  suiteName: string;
  stepCount: number | null;
}

export function RunForm({ suiteId, suiteName, stepCount }: RunFormProps) {
  const navigate = useNavigate();
  const [values, setValues] = useState<RunFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<RunFormErrors>({});
  const [invalidResponse, setInvalidResponse] = useState(false);
  const start = useSubmit(
    (snapshot: RunFormValues, signal: AbortSignal): Promise<Run> =>
      snapshot.mode === "DUAL"
        ? startDual(toDualInput(suiteId, snapshot), { signal })
        : startSingle(toSingleInput(suiteId, snapshot), { signal }),
  );

  function update<K extends keyof RunFormValues>(
    key: K,
    value: RunFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateRunForm(values);
    setErrors(found);
    setInvalidResponse(false);

    if (Object.keys(found).length > 0) {
      return;
    }

    const run = await start.submit(values);

    if (!run) {
      return;
    }
    if (typeof run.id !== "string" || !run.id) {
      setInvalidResponse(true);
      return;
    }
    navigate(`/runs/${encodeURIComponent(run.id)}`);
  }

  const dual = values.mode === "DUAL";
  const errorMessage = invalidResponse
    ? "O serviço retornou uma resposta inesperada ao iniciar a run. Tente novamente."
    : start.error?.message;
  const pendingText = dual
    ? "A suite está sendo executada nas duas bases. Isso pode levar alguns instantes."
    : "Capturando o estado inicial (BEFORE)...";

  return (
    <form className="stack run-form" noValidate onSubmit={handleSubmit}>
      <dl className="summary-box">
        <div>
          <dt>Suite</dt>
          <dd>{suiteName}</dd>
          {stepCount !== null && (
            <dd>
              {stepCount} {stepCount === 1 ? "step" : "steps"}
            </dd>
          )}
        </div>
      </dl>

      {stepCount === 0 && (
        <Message title="Suite sem steps" tone="note">
          Esta suite não tem steps. Você ainda pode iniciar a comparação, mas
          não há chamadas para executar.
        </Message>
      )}

      <ModeSelector
        disabled={start.pending}
        onChange={(mode) => update("mode", mode)}
        value={values.mode}
      />

      {dual ? (
        <div className="bases">
          <TextField
            autoComplete="off"
            disabled={start.pending}
            error={errors.baseA}
            label="Base A"
            onChange={(event) => update("baseA", event.target.value)}
            placeholder="https://api-a.example.test"
            value={values.baseA}
          />
          <TextField
            autoComplete="off"
            disabled={start.pending}
            error={errors.baseB}
            label="Base B"
            onChange={(event) => update("baseB", event.target.value)}
            placeholder="https://api-b.example.test"
            value={values.baseB}
          />
        </div>
      ) : (
        <TextField
          autoComplete="off"
          disabled={start.pending}
          error={errors.base}
          hint="Mesma base para BEFORE e AFTER."
          label="Base"
          onChange={(event) => update("base", event.target.value)}
          placeholder="https://api.example.test"
          value={values.base}
        />
      )}

      <Message title="Execução real" tone="note">
        Iniciar a comparação dispara execuções reais contra{" "}
        {dual ? (
          <>
            as bases{" "}
            <strong className="mono break-any">{values.baseA.trim() || "A"}</strong>{" "}
            e{" "}
            <strong className="mono break-any">{values.baseB.trim() || "B"}</strong>
          </>
        ) : (
          <>
            a base{" "}
            <strong className="mono break-any">{values.base.trim() || "—"}</strong>
          </>
        )}
        .
      </Message>

      {errorMessage && <Message tone="error">{errorMessage}</Message>}
      {start.pending && <Message live>{pendingText}</Message>}

      <div className="cluster">
        <Button disabled={start.pending} type="submit">
          {start.pending ? "Executando..." : "Iniciar comparação"}
        </Button>
        <Button
          to={`/suites/${encodeURIComponent(suiteId)}`}
          variant="secondary"
        >
          Voltar para a suite
        </Button>
      </div>
    </form>
  );
}
