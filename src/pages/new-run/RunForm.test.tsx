import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { deferred, json, mockFetch } from "../../test/fetchMock";
import { RunForm } from "./RunForm";

function RunTarget() {
  const { runId } = useParams();
  return <p>Run aberta: {runId}</p>;
}

function renderForm(stepCount: number | null = 2) {
  return render(
    <MemoryRouter initialEntries={["/runs/new"]}>
      <Routes>
        <Route
          element={<RunForm stepCount={stepCount} suiteId="s1" suiteName="Checkout" />}
          path="/runs/new"
        />
        <Route element={<RunTarget />} path="/runs/:runId" />
      </Routes>
    </MemoryRouter>,
  );
}

const created = {
  id: "r 1",
  suite_id: "s1",
  mode: "DUAL",
  status: "COMPLETED",
  created_at: "2026-10-16T12:00:00Z",
};

describe("RunForm", () => {
  it("valida campos obrigatórios sem chamar a API", async () => {
    const user = userEvent.setup();
    const { calls } = mockFetch();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(screen.getByText("Informe a base A.")).toBeInTheDocument();
    expect(screen.getByText("Informe a base B.")).toBeInTheDocument();
    expect(screen.getByLabelText("Base A")).toHaveAttribute("aria-invalid", "true");
    expect(calls).toHaveLength(0);
  });

  it("inicia DUAL no endpoint correto e abre a run retornada", async () => {
    const user = userEvent.setup();
    const { calls } = mockFetch({ "POST /runs/dual": json(200, created) });
    renderForm();

    await user.type(screen.getByLabelText("Base A"), " http://a.test ");
    await user.type(screen.getByLabelText("Base B"), "http://b.test");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(await screen.findByText("Run aberta: r 1")).toBeInTheDocument();
    expect(calls).toHaveLength(1);
    expect(JSON.parse(calls[0].body ?? "")).toEqual({
      suite_id: "s1",
      base_a: "http://a.test",
      base_b: "http://b.test",
    });
  });

  it("inicia SINGLE no endpoint correto", async () => {
    const user = userEvent.setup();
    const { calls } = mockFetch({
      "POST /runs/single/start": json(200, {
        ...created,
        id: "r2",
        mode: "SINGLE",
        status: "WAITING_USER",
      }),
    });
    renderForm();

    await user.click(screen.getByRole("radio", { name: /SINGLE/ }));
    expect(screen.queryByLabelText("Base A")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("Base"), "http://x.test");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(await screen.findByText("Run aberta: r2")).toBeInTheDocument();
    expect(calls[0].method).toBe("POST");
    expect(calls[0].path).toBe("/runs/single/start");
    expect(JSON.parse(calls[0].body ?? "")).toEqual({
      suite_id: "s1",
      base: "http://x.test",
    });
  });

  it("bloqueia envio duplicado durante o POST", async () => {
    const user = userEvent.setup();
    const pending = deferred<Response>();
    const { calls } = mockFetch({ "POST /runs/dual": () => pending.promise });
    renderForm();

    await user.type(screen.getByLabelText("Base A"), "a");
    await user.type(screen.getByLabelText("Base B"), "b");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    const busy = screen.getByRole("button", { name: "Executando..." });
    expect(busy).toBeDisabled();
    expect(screen.getByLabelText("Base A")).toBeDisabled();
    expect(
      screen.getByText(/A suite está sendo executada nas duas bases/),
    ).toBeInTheDocument();
    await user.click(busy);
    expect(calls).toHaveLength(1);

    pending.resolve(json(200, created));
    expect(await screen.findByText("Run aberta: r 1")).toBeInTheDocument();
  });

  it("mantém o formulário após erro da API", async () => {
    const user = userEvent.setup();
    mockFetch({
      "POST /runs/dual": json(400, { error: "suite has no steps", timestamp: "t" }),
    });
    renderForm(0);

    expect(screen.getByText(/Esta suite não tem steps/)).toBeInTheDocument();
    await user.type(screen.getByLabelText("Base A"), "http://a");
    await user.type(screen.getByLabelText("Base B"), "http://b");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(await screen.findByText("suite has no steps")).toBeInTheDocument();
    expect(screen.getByLabelText("Base A")).toHaveValue("http://a");
    expect(screen.getByRole("button", { name: "Iniciar comparação" })).toBeEnabled();
  });

  it("abre a run quando o DUAL volta em FAILED", async () => {
    const user = userEvent.setup();
    mockFetch({
      "POST /runs/dual": json(201, {
        ...created,
        id: "r3",
        status: "FAILED",
        error: "connection refused",
      }),
    });
    renderForm();

    await user.type(screen.getByLabelText("Base A"), "http://a.test");
    await user.type(screen.getByLabelText("Base B"), "http://b.test");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(await screen.findByText("Run aberta: r3")).toBeInTheDocument();
  });

  it("abre a run quando o SINGLE volta em FAILED", async () => {
    const user = userEvent.setup();
    mockFetch({
      "POST /runs/single/start": json(201, {
        ...created,
        id: "r4",
        mode: "SINGLE",
        status: "FAILED",
      }),
    });
    renderForm();

    await user.click(screen.getByRole("radio", { name: /SINGLE/ }));
    await user.type(screen.getByLabelText("Base"), "http://x.test");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(await screen.findByText("Run aberta: r4")).toBeInTheDocument();
  });

  it("não navega quando a resposta não traz ID", async () => {
    const user = userEvent.setup();
    mockFetch({ "POST /runs/dual": json(200, { status: "COMPLETED" }) });
    renderForm();

    await user.type(screen.getByLabelText("Base A"), "a");
    await user.type(screen.getByLabelText("Base B"), "b");
    await user.click(screen.getByRole("button", { name: "Iniciar comparação" }));

    expect(
      await screen.findByText(/resposta inesperada ao iniciar a run/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Run aberta/)).not.toBeInTheDocument();
  });
});
