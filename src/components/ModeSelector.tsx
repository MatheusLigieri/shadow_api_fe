import { Check } from "flyer-react";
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
    <fieldset className="fieldset" disabled={disabled}>
      <legend>Modo</legend>
      <div className="mode-options">
        {OPTIONS.map((option) => (
          <Check
            checked={value === option.value}
            className="mode-option"
            key={option.value}
            label={
              <span className="mode-option__text">
                <span className="mode-option__name">{option.label}</span>
                <span className="mode-option__description">
                  {option.description}
                </span>
              </span>
            }
            name="run-mode"
            onChange={() => onChange(option.value)}
            type="radio"
            value={option.value}
          />
        ))}
      </div>
    </fieldset>
  );
}
