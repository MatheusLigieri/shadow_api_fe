import type { HttpMethod, Step, StepInput } from "../../api";

export const HTTP_METHODS: readonly HttpMethod[] = [
  "GET",
  "POST",
  "PUT",
  "DELETE",
  "PATCH",
  "HEAD",
  "OPTIONS",
];

export interface StepFormValues {
  position: string;
  method: HttpMethod;
  path: string;
  headersJson: string;
  bodyText: string;
}

export interface StepFormErrors {
  position?: string;
  path?: string;
  headersJson?: string;
}

export function sortSteps(steps: readonly Step[]): Step[] {
  return steps
    .map((step, index) => ({ step, index }))
    .sort((a, b) => a.step.position - b.step.position || a.index - b.index)
    .map(({ step }) => step);
}

export function emptyFormValues(steps: readonly Step[]): StepFormValues {
  const next = steps.length
    ? Math.max(...steps.map((step) => step.position)) + 1
    : 0;
  return {
    position: String(next),
    method: "GET",
    path: "",
    headersJson: "{}",
    bodyText: "",
  };
}

export function valuesFromStep(step: Step): StepFormValues {
  return {
    position: String(step.position ?? 0),
    method: step.method,
    path: step.path ?? "",
    headersJson: step.headers_json ?? "",
    bodyText: step.body_text ?? "",
  };
}

export function validateForm(values: StepFormValues): StepFormErrors {
  const errors: StepFormErrors = {};

  if (!/^-?\d+$/.test(values.position.trim())) {
    errors.position = "Informe um número inteiro.";
  }
  if (!values.path.trim()) {
    errors.path = "Informe o caminho do endpoint.";
  }
  try {
    JSON.parse(values.headersJson);
  } catch {
    errors.headersJson = "Informe um JSON válido, ex.: {}.";
  }

  return errors;
}

// extractors_json não é editável: novo step envia null e, na edição, o valor
// existente é reenviado intacto.
export function toStepInput(
  values: StepFormValues,
  extractorsJson: string | null,
): StepInput {
  return {
    position: Number.parseInt(values.position.trim(), 10),
    method: values.method,
    path: values.path.trim(),
    headers_json: values.headersJson,
    body_text: values.bodyText,
    extractors_json: extractorsJson,
  };
}

export function stepToInput(step: Step, position: number): StepInput {
  return {
    position,
    method: step.method,
    path: step.path ?? "",
    headers_json: step.headers_json ?? "",
    body_text: step.body_text ?? "",
    extractors_json: step.extractors_json ?? null,
  };
}
