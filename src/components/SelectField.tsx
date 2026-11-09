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
    <div className="grid min-w-0 gap-2">
      <label className="text-sm font-medium text-slate-200" htmlFor={selectId}>
        {label}
      </label>
      <select
        aria-describedby={descriptionId}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full min-w-0 rounded-lg border border-white/12 bg-slate-950/60 px-3 text-sm text-slate-100 outline-none focus:border-cyan-300/70 focus:ring-2 focus:ring-cyan-300/15 aria-invalid:border-rose-300/70"
        id={selectId}
        {...selectProps}
      >
        {children}
      </select>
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
