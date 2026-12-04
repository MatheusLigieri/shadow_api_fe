import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { json, mockFetch, noContent, text } from "../test/fetchMock";
import { SuiteDetailsPage } from "./SuiteDetailsPage";
import { SuitesPage } from "./SuitesPage";

const steps = [
  {
    id: "st1",
    suite_id: "s1",
    position: 0,
    method: "GET",
    path: "/items",
    headers_json: "{}",
    body_text: "",
    extractors_json: null,
  },
  {
    id: "st2",
    suite_id: "s1",
    position: 1,
    method: "POST",
    path: "/items",
    headers_json: "{}",
    body_text: "",
    extractors_json: null,
  },
];

function setup(deleteReply: Response) {
  const mock = mockFetch({
    "GET /suites/s1": json(200, { id: "s1", name: "Checkout" }),
    "GET /suites/s1/steps": json(200, steps),
    "DELETE /suites/s1": deleteReply,
    "GET /suites": text(200, "null"),
  });
  render(
    <MemoryRouter initialEntries={["/suites/s1"]}>
      <Routes>
        <Route element={<SuitesPage />} path="/suites" />
        <Route element={<SuiteDetailsPage />} path="/suites/:suiteId" />
      </Routes>
    </MemoryRouter>,
  );
  return mock;
}

async function openDialog() {
  const user = userEvent.setup();
  await user.click(await screen.findByRole("button", { name: "Excluir suite" }));
  const dialog = screen.getByRole("dialog", { name: "Excluir suite?" });
  return { user, dialog };
}

async function findNotice(message: string) {
  const paragraph = await screen.findByText(message);
  return paragraph.closest("[role]");
}

function routes(calls: { method: string; path: string }[]) {
  return calls.map((call) => `${call.method} ${call.path}`);
}

describe("SuiteDetailsPage — excluir suite", () => {
  it("abre com foco em Cancelar, mostra nome e steps e cancelar não exclui", async () => {
    const { calls } = setup(noContent());
    await screen.findAllByText("/items");
    const { user, dialog } = await openDialog();

    expect(within(dialog).getByRole("button", { name: "Cancelar" })).toHaveFocus();
    expect(within(dialog).getByText("Checkout")).toBeInTheDocument();
    expect(dialog).toHaveTextContent("Checkout (2 steps)");
    expect(dialog).toHaveTextContent("Esta ação não tem desfazer.");

    await user.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(routes(calls)).not.toContain("DELETE /suites/s1");
  });

  it("exclui e volta para /suites com aviso de sucesso", async () => {
    const { calls } = setup(noContent());
    await screen.findAllByText("/items");
    const { user, dialog } = await openDialog();

    await user.click(within(dialog).getByRole("button", { name: "Excluir suite" }));

    expect(await findNotice("Suite “Checkout” excluída.")).toHaveAttribute(
      "role",
      "status",
    );
    expect(screen.getByRole("heading", { level: 1, name: "Suites" })).toBeInTheDocument();
    expect(routes(calls)).toContain("DELETE /suites/s1");
  });

  it("trata 404 como suite já excluída", async () => {
    setup(json(404, { error: "suite not found", timestamp: "t" }));
    await screen.findAllByText("/items");
    const { user, dialog } = await openDialog();

    await user.click(within(dialog).getByRole("button", { name: "Excluir suite" }));

    expect(await findNotice("A suite já tinha sido excluída.")).toHaveAttribute(
      "role",
      "status",
    );
  });

  it("409 mostra mensagem própria e mantém o diálogo aberto", async () => {
    setup(json(409, { error: "suite has a run in progress", timestamp: "t" }));
    await screen.findAllByText("/items");
    const { user, dialog } = await openDialog();

    await user.click(within(dialog).getByRole("button", { name: "Excluir suite" }));

    expect(await within(dialog).findByRole("alert")).toHaveTextContent(
      "Esta suite tem uma run em andamento. Aguarde a run terminar e tente de novo. Nada foi excluído.",
    );
    expect(dialog).not.toHaveTextContent("suite has a run in progress");
    expect(screen.getByRole("dialog", { name: "Excluir suite?" })).toBeInTheDocument();
  });

  it("500 não JSON mostra mensagem genérica sem detalhes", async () => {
    setup(text(500, "panic: db at /internal/sqlrepo"));
    await screen.findAllByText("/items");
    const { user, dialog } = await openDialog();

    await user.click(within(dialog).getByRole("button", { name: "Excluir suite" }));

    const alert = await within(dialog).findByRole("alert");
    expect(alert).toHaveTextContent("O serviço encontrou um erro interno.");
    expect(alert).not.toHaveTextContent("internal/sqlrepo");
  });
});
