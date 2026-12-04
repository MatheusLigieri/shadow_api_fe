import { useId, type ComponentProps } from "react";

interface SelectFieldProps extends ComponentProps<"select"> {
  label: string;
  hint?: string;
  error?: string;
}

export function SelectField({
  id,
  label,
  hint,
  error,
  children,
  ...selectProps
}: SelectFieldProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const descriptionId = hint || error ? `${selectId}-description` : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={selectId}>
        {label}
      </label>
      <select
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className="input"
        id={selectId}
        {...selectProps}
      >
        {children}
      </select>
      {(hint || error) && (
        <p className={error ? "field__error" : "field__hint"} id={descriptionId}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
