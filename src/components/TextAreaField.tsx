import { useId, type ComponentProps } from "react";

interface TextAreaFieldProps extends ComponentProps<"textarea"> {
  label: string;
  hint?: string;
  error?: string;
}

export function TextAreaField({
  id,
  label,
  hint,
  error,
  ...textareaProps
}: TextAreaFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const descriptionId = hint || error ? `${fieldId}-description` : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className="input mono"
        id={fieldId}
        spellCheck={false}
        {...textareaProps}
      />
      {(hint || error) && (
        <p className={error ? "field__error" : "field__hint"} id={descriptionId}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
