import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "./ConfirmDialog";

function renderDialog(props: { pending?: boolean } = {}) {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  render(
    <ConfirmDialog
      confirmLabel="Remover step"
      onCancel={onCancel}
      onConfirm={onConfirm}
      pending={props.pending}
      title="Remover step?"
    >
      <p>Esta ação não tem desfazer.</p>
    </ConfirmDialog>,
  );
  return { onCancel, onConfirm };
}

describe("ConfirmDialog", () => {
  it("abre com foco em Cancelar e Esc cancela sem confirmar", () => {
    const { onCancel, onConfirm } = renderDialog();

    const dialog = screen.getByRole("dialog", { name: "Remover step?" });
    expect(screen.getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Fechar" })).not.toBeInTheDocument();

    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent(dialog, new Event("cancel", { cancelable: true }));

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("ignora Esc e desabilita as ações durante a remoção", () => {
    const { onCancel, onConfirm } = renderDialog({ pending: true });

    const dialog = screen.getByRole("dialog", { name: "Remover step?" });
    const cancelEvent = new Event("cancel", { cancelable: true });
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent(dialog, cancelEvent);

    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(dialog).toHaveAttribute("open");
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Removendo..." })).toBeDisabled();
  });

  it("usa o texto pendente informado", () => {
    render(
      <ConfirmDialog
        confirmLabel="Excluir suite"
        onCancel={vi.fn()}
        onConfirm={vi.fn()}
        pending
        pendingLabel="Excluindo..."
        title="Excluir suite?"
      >
        <p>Esta ação não tem desfazer.</p>
      </ConfirmDialog>,
    );

    expect(screen.getByRole("button", { name: "Excluindo..." })).toBeDisabled();
  });

  it("confirma só pelo botão e devolve o foco ao gatilho ao fechar", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)} type="button">
            Remover
          </button>
          {open && (
            <ConfirmDialog
              confirmLabel="Remover step"
              onCancel={() => setOpen(false)}
              onConfirm={() => {
                onConfirm();
                setOpen(false);
              }}
              title="Remover step?"
            >
              <p>Esta ação não tem desfazer.</p>
            </ConfirmDialog>
          )}
        </>
      );
    }

    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Remover" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Remover step" }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
