import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { json, mockFetch } from "../test/fetchMock";
import { SuitesPage } from "./SuitesPage";

let currentState: unknown = "não lido";

function StateProbe() {
  currentState = useLocation().state;
  return null;
}

function renderSuites(state?: unknown) {
  mockFetch({ "GET /suites": json(200, [{ id: "s2", name: "Outra" }]) });
  render(
    <MemoryRouter initialEntries={[{ pathname: "/suites", state }]}>
      <Routes>
        <Route
          element={
            <>
              <SuitesPage />
              <StateProbe />
            </>
          }
          path="/suites"
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("SuitesPage — aviso de suite excluída", () => {
  it("mostra o aviso vindo da navegação e limpa o state do histórico", async () => {
    renderSuites({ suiteNotice: "Suite “Checkout” excluída." });

    const notice = screen.getByText("Suite “Checkout” excluída.");
    expect(notice.closest("[role]")).toHaveAttribute("role", "status");
    expect(await screen.findByText("Outra")).toBeInTheDocument();
    expect(currentState).toBeNull();
    expect(notice).toBeInTheDocument();
  });

  it("não mostra aviso sem state", async () => {
    renderSuites();

    expect(await screen.findByText("Outra")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
