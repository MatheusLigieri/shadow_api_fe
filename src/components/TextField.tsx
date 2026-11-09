import { useId, type ComponentProps } from "react";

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
  ...inputProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = hint || error ? `${inputId}-description` : undefined;

  return (
    <div className="grid min-w-0 gap-2">
      <label className="text-sm font-medium text-slate-200" htmlFor={inputId}>
        {label}
      </label>
      <input
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full min-w-0 rounded-lg border border-white/12 bg-slate-950/60 px-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/15 aria-invalid:border-rose-300/70"
        id={inputId}
        {...inputProps}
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
