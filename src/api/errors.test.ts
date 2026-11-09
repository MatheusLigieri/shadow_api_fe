import { describe, expect, it } from "vitest";
import {
  ApiRequestError,
  httpError,
  invalidResponseError,
  isAbortError,
  networkError,
} from "./errors";

describe("httpError", () => {
  it("usa a mensagem do envelope em 4xx", () => {
    const error = httpError(400, '{"error":"  name is required ","timestamp":"t"}');
    expect(error).toBeInstanceOf(ApiRequestError);
    expect(error).toMatchObject({
      kind: "http",
      status: 400,
      message: "name is required",
    });
  });

  it("usa mensagem por status quando o corpo não é JSON ou não tem error", () => {
    expect(httpError(404, "404 page not found").message).toBe(
      "O recurso solicitado não foi encontrado.",
    );
    expect(httpError(405, "").message).toBe(
      "Esta operação não é suportada pelo serviço.",
    );
    expect(httpError(415, '{"error":"   "}').message).toBe(
      "O serviço não aceitou o formato dos dados enviados.",
    );
    expect(httpError(400, '{"message":"x"}').message).toBe(
      "Os dados enviados são inválidos. Revise e tente novamente.",
    );
    expect(httpError(409, "conflict").message).toBe(
      "Não foi possível concluir a operação. Tente novamente.",
    );
  });

  it("não expõe o corpo em 5xx", () => {
    const body = '{"error":"pq: connection refused at 10.0.0.5:5432"}';
    const error = httpError(500, body);
    expect(error.message).toBe(
      "O serviço encontrou um erro interno. Tente novamente em instantes.",
    );
    expect(error.status).toBe(500);
    expect(httpError(502, body).message).not.toContain("10.0.0.5");
  });

  it("usa a mensagem de indisponibilidade em 503 sem ler o corpo", () => {
    expect(httpError(503, '{"error":"db down"}').message).toBe(
      "O serviço está indisponível no momento. Tente novamente em instantes.",
    );
  });

  it("marca apenas 404 HTTP como não encontrado", () => {
    expect(httpError(404, "").isNotFound).toBe(true);
    expect(httpError(400, "").isNotFound).toBe(false);
    expect(invalidResponseError(404).isNotFound).toBe(false);
  });
});

describe("outros erros", () => {
  it("cria erro de rede e de resposta inválida", () => {
    expect(networkError()).toMatchObject({ kind: "network", status: undefined });
    expect(invalidResponseError(200)).toMatchObject({
      kind: "invalid-response",
      status: 200,
    });
  });

  it("reconhece AbortError", () => {
    expect(isAbortError(new DOMException("x", "AbortError"))).toBe(true);
    expect(isAbortError({ name: "AbortError" })).toBe(true);
    expect(isAbortError(new Error("x"))).toBe(false);
    expect(isAbortError(null)).toBe(false);
  });
});
