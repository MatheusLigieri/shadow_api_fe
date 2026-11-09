import { useEffect, useRef, useState, type FormEvent } from "react";
import { createStep, updateStep, type Step } from "../../api";
import { Button } from "../../components/Button";
import { Message } from "../../components/Message";
import { SelectField } from "../../components/SelectField";
import { TextAreaField } from "../../components/TextAreaField";
import { TextField } from "../../components/TextField";
import { useSubmit } from "../../hooks/useSubmit";
import {
  HTTP_METHODS,
  emptyFormValues,
  toStepInput,
  validateForm,
  valuesFromStep,
  type StepFormErrors,
  type StepFormValues,
} from "./stepFormModel";

interface StepFormProps {
  suiteId: string;
  steps: readonly Step[];
  editing: Step | null;
  onSaved: (step: Step) => void;
  onCancel: () => void;
}

export function StepForm({
  suiteId,
  steps,
  editing,
  onSaved,
  onCancel,
}: StepFormProps) {
  const [values, setValues] = useState<StepFormValues>(() =>
    editing ? valuesFromStep(editing) : emptyFormValues(steps),
  );
  const [errors, setErrors] = useState<StepFormErrors>({});
  const [invalidResponse, setInvalidResponse] = useState(false);
  const pathRef = useRef<HTMLInputElement>(null);
  const save = useSubmit(
    (input: ReturnType<typeof toStepInput>, signal: AbortSignal) =>
      editing
        ? updateStep(editing.id, input, { signal })
        : createStep(suiteId, input, { signal }),
  );

  useEffect(() => {
    pathRef.current?.focus();
  }, []);

  function update<K extends keyof StepFormValues>(
    key: K,
    value: StepFormValues[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateForm(values);
    setErrors(found);
    setInvalidResponse(false);

    if (Object.keys(found).length > 0) {
      return;
    }

    const saved = await save.submit(
      toStepInput(values, editing?.extractors_json ?? null),
    );

    if (!saved) {
      return;
    }
    if (typeof saved.id !== "string" || !saved.id) {
      setInvalidResponse(true);
      return;
    }
    onSaved(saved);
  }

  const errorMessage = invalidResponse
    ? "O serviço retornou uma resposta inesperada ao salvar o step. Tente novamente."
    : save.error?.message;

  return (
    <form
      aria-label={editing ? "Editar step" : "Novo step"}
      className="grid gap-4 rounded-xl border border-cyan-200/15 bg-slate-950/40 p-4"
      noValidate
      onSubmit={handleSubmit}
    >
      <h3 className="text-base font-semibold text-white">
        {editing ? "Editar step" : "Novo step"}
      </h3>
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr_8rem]">
        <SelectField
          label="Método"
          onChange={(event) =>
            update("method", event.target.value as StepFormValues["method"])
          }
          value={values.method}
        >
          {HTTP_METHODS.map((method) => (
            <option key={method} value={method}>
              {method}
            </option>
          ))}
        </SelectField>
        <TextField
          autoComplete="off"
          error={errors.path}
          label="Path"
          onChange={(event) => update("path", event.target.value)}
          placeholder="/api/items"
          ref={pathRef}
          value={values.path}
        />
        <TextField
          error={errors.position}
          inputMode="numeric"
          label="Posição"
          onChange={(event) => update("position", event.target.value)}
          value={values.position}
        />
      </div>
      <TextAreaField
        error={errors.headersJson}
        hint="JSON em texto, enviado como string."
        label="Headers (JSON)"
        onChange={(event) => update("headersJson", event.target.value)}
        value={values.headersJson}
      />
      <TextAreaField
        label="Body"
        onChange={(event) => update("bodyText", event.target.value)}
        value={values.bodyText}
      />
      <p className="text-xs text-slate-400">
        Extractors não são editáveis nesta versão
        {editing?.extractors_json ? " e serão preservados" : ""}; também ainda
        não são executados pelo runner.
      </p>
      {errorMessage && <Message tone="error">{errorMessage}</Message>}
      <div className="flex flex-wrap gap-3">
        <Button disabled={save.pending} type="submit">
          {save.pending ? "Salvando..." : "Salvar step"}
        </Button>
        <Button
          disabled={save.pending}
          onClick={onCancel}
          type="button"
          variant="secondary"
        >
          Cancelar
        </Button>
      </div>
    </form>
  );
}
