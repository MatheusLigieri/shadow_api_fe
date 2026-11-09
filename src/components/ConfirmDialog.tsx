import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./Button";

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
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

  return (
    <dialog
      aria-labelledby="confirm-dialog-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-white/10 bg-slate-900 p-6 text-slate-100 shadow-2xl backdrop:bg-black/60"
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) {
          onCancel();
        }
      }}
      ref={dialogRef}
    >
      <h2 className="text-lg font-semibold text-white" id="confirm-dialog-title">
        {title}
      </h2>
      <div className="mt-3 grid gap-3 text-sm leading-6 text-slate-300">
        {children}
        {error && (
          <p className="rounded-lg border border-rose-200/20 bg-rose-300/10 px-3 py-2 text-rose-100" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-200 disabled:opacity-60"
          disabled={pending}
          onClick={onCancel}
          ref={cancelRef}
          type="button"
        >
          Cancelar
        </button>
        <Button disabled={pending} onClick={onConfirm} type="button">
          {pending ? "Removendo..." : confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
