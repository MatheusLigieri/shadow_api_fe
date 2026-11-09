import type { RunMode, StartDualInput, StartSingleInput } from "../../api";

export interface RunFormValues {
  mode: RunMode;
  baseA: string;
  baseB: string;
  base: string;
}

export interface RunFormErrors {
  baseA?: string;
  baseB?: string;
  base?: string;
}

export const EMPTY_VALUES: RunFormValues = {
  mode: "DUAL",
  baseA: "",
  baseB: "",
  base: "",
};

// Só presença; o contrato não define formato de URL.
export function validateRunForm(values: RunFormValues): RunFormErrors {
  const errors: RunFormErrors = {};

  if (values.mode === "DUAL") {
    if (!values.baseA.trim()) errors.baseA = "Informe a base A.";
    if (!values.baseB.trim()) errors.baseB = "Informe a base B.";
  } else if (!values.base.trim()) {
    errors.base = "Informe a base.";
  }

  return errors;
}

export function toDualInput(
  suiteId: string,
  values: RunFormValues,
): StartDualInput {
  return {
    suite_id: suiteId,
    base_a: values.baseA.trim(),
    base_b: values.baseB.trim(),
  };
}

export function toSingleInput(
  suiteId: string,
  values: RunFormValues,
): StartSingleInput {
  return { suite_id: suiteId, base: values.base.trim() };
}
