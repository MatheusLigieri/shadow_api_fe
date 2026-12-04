import { useState } from "react";
import { Button } from "../../components/Button";

const COPIED = "ID copiado";
const COPY_FAILED =
  "Não foi possível copiar. Selecione o ID e copie manualmente.";

export function RunId({ id }: { id: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      if (!navigator.clipboard) {
        throw new Error("clipboard indisponível");
      }
      await navigator.clipboard.writeText(id);
      setStatus(COPIED);
    } catch {
      setStatus(COPY_FAILED);
    }
  }

  return (
    <div className="run-id">
      <span className="meta-label">ID</span>
      <span className="run-id__value mono">{id}</span>
      <Button
        aria-label="Copiar ID da run"
        onClick={copy}
        size="sm"
        type="button"
        variant="secondary"
      >
        Copiar ID
      </Button>
      <span aria-live="polite" className="run-id__status">
        {status}
      </span>
    </div>
  );
}
