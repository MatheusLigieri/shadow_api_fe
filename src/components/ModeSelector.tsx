import type { RunMode } from "../api";

interface ModeSelectorProps {
  value: RunMode;
  disabled?: boolean;
  onChange: (mode: RunMode) => void;
}

const OPTIONS: { value: RunMode; label: string; description: string }[] = [
  {
    value: "DUAL",
    label: "DUAL",
    description: "Compara duas bases (A e B) na mesma execução.",
  },
  {
    value: "SINGLE",
    label: "SINGLE",
    description:
      "Captura o estado BEFORE, aguarda uma intervenção externa e compara com AFTER.",
  },
];

export function ModeSelector({ value, disabled, onChange }: ModeSelectorProps) {
  return (
    <fieldset className="grid gap-3" disabled={disabled}>
      <legend className="mb-2 text-sm font-medium text-slate-200">Modo</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map((option) => (
          <label
            className={`flex cursor-pointer gap-3 rounded-xl border p-4 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cyan-200 ${
              value === option.value
                ? "border-cyan-200/50 bg-cyan-200/8"
                : "border-white/10 bg-slate-950/40"
            }`}
            key={option.value}
          >
            <input
              checked={value === option.value}
              className="mt-1 accent-cyan-300"
              name="run-mode"
              onChange={() => onChange(option.value)}
              type="radio"
              value={option.value}
            />
            <span className="grid gap-1">
              <span className="font-semibold text-slate-100">{option.label}</span>
              <span className="text-slate-400">{option.description}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
