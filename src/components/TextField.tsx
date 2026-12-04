import { useId, type ComponentProps } from "react";
import { cx } from "flyer-react";

interface TextFieldProps extends ComponentProps<"input"> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextField({
  id,
  label,
  hint,
  error,
  className,
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = hint || error ? `${inputId}-description` : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className={cx("input", className)}
        id={inputId}
        {...inputProps}
      />
      {(hint || error) && (
        <p className={error ? "field__error" : "field__hint"} id={descriptionId}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
