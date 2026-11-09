export type ApiRequestErrorKind = "network" | "http" | "invalid-response";

export class ApiRequestError extends Error {
  readonly kind: ApiRequestErrorKind;
  readonly status?: number;

  constructor(kind: ApiRequestErrorKind, message: string, status?: number) {
    super(message);
    this.name = "ApiRequestError";
    this.kind = kind;
    this.status = status;
  }

  get isNotFound(): boolean {
    return this.kind === "http" && this.status === 404;
  }
}

export function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    error.name === "AbortError"
  );
}

const NETWORK_MESSAGE =
  "Não foi possível conectar ao serviço. Verifique sua conexão e tente novamente.";
const INVALID_RESPONSE_MESSAGE =
  "O serviço retornou uma resposta inesperada. Tente novamente.";

const STATUS_MESSAGES: Record<number, string> = {
  400: "Os dados enviados são inválidos. Revise e tente novamente.",
  404: "O recurso solicitado não foi encontrado.",
  405: "Esta operação não é suportada pelo serviço.",
  415: "O serviço não aceitou o formato dos dados enviados.",
  503: "O serviço está indisponível no momento. Tente novamente em instantes.",
};

const SERVER_ERROR_MESSAGE =
  "O serviço encontrou um erro interno. Tente novamente em instantes.";
const GENERIC_HTTP_MESSAGE =
  "Não foi possível concluir a operação. Tente novamente.";

export function networkError(): ApiRequestError {
  return new ApiRequestError("network", NETWORK_MESSAGE);
}

export function invalidResponseError(status: number): ApiRequestError {
  return new ApiRequestError("invalid-response", INVALID_RESPONSE_MESSAGE, status);
}

// A mensagem do envelope JSON só é usada em erros 4xx; 5xx usa texto genérico
// para não expor detalhes internos ao usuário.
export function httpError(status: number, body: string): ApiRequestError {
  if (status >= 500 && status !== 503) {
    return new ApiRequestError("http", SERVER_ERROR_MESSAGE, status);
  }

  const envelopeMessage = status < 500 ? readEnvelopeMessage(body) : undefined;
  const message =
    envelopeMessage ?? STATUS_MESSAGES[status] ?? GENERIC_HTTP_MESSAGE;

  return new ApiRequestError("http", message, status);
}

function readEnvelopeMessage(body: string): string | undefined {
  if (!body) {
    return undefined;
  }

  try {
    const parsed: unknown = JSON.parse(body);

    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "error" in parsed &&
      typeof parsed.error === "string" &&
      parsed.error.trim()
    ) {
      return parsed.error.trim();
    }
  } catch {
    // Corpo não JSON (ex.: 404/405 sem envelope): usa a mensagem por status.
  }

  return undefined;
}
