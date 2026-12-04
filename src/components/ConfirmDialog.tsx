import { useEffect, useRef, type ReactNode } from "react";
import { Cluster } from "flyer-react";
import { Button } from "./Button";
import { Message } from "./Message";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  pendingLabel?: string;
  pending?: boolean;
  error?: string;
  children: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
}

// Modal nativo: Esc e o fechamento equivalem a cancelar; nunca confirmam.
export function ConfirmDialog({
  title,
  confirmLabel,
  pendingLabel = "Removendo...",
  pending = false,
  error,
  children,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const triggerRef = useRef<Element | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    // Captura uma única vez (o StrictMode executa o efeito duas vezes em dev).
    triggerRef.current ??= document.activeElement;
    const trigger = triggerRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    }

    // Devolve o foco ao gatilho; se ele saiu da tela, usa o título da página.
    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus();
        return;
      }
      const heading = document.querySelector<HTMLElement>("main h1");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus();
    };
  }, []);

  function requestCancel() {
    if (!pending) {
      onCancel();
    }
  }

  return (
    <dialog
      aria-labelledby="confirm-dialog-title"
      className="dialog confirm-dialog"
      onCancel={(event) => {
        event.preventDefault();
        requestCancel();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          requestCancel();
        }
      }}
      ref={dialogRef}
    >
      <h2 className="dialog__title" id="confirm-dialog-title">
        {title}
      </h2>
      <div className="confirm-dialog__body">
        {children}
        {error && <Message tone="error">{error}</Message>}
      </div>
      <Cluster className="confirm-dialog__actions">
        <Button
          disabled={pending}
          onClick={onCancel}
          ref={cancelRef}
          type="button"
          variant="secondary"
        >
          Cancelar
        </Button>
        <Button
          disabled={pending}
          onClick={onConfirm}
          type="button"
          variant="danger"
        >
          {pending ? pendingLabel : confirmLabel}
        </Button>
      </Cluster>
    </dialog>
  );
}
