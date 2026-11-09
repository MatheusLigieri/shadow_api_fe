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
    <div className="grid min-w-0 gap-2">
      <label className="text-sm font-medium text-slate-200" htmlFor={fieldId}>
        {label}
      </label>
      <textarea
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className="min-h-24 w-full min-w-0 rounded-lg border border-white/12 bg-slate-950/60 px-3 py-2 font-mono text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/15 aria-invalid:border-rose-300/70"
        id={fieldId}
        spellCheck={false}
        {...textareaProps}
      />
      {(hint || error) && (
        <p
          className={`text-xs ${error ? "text-rose-200" : "text-slate-400"}`}
          id={descriptionId}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
