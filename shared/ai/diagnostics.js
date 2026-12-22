export class AIStageError extends Error {
  constructor(stage, message, { status = 500, cause } = {}) {
    super(message, { cause });
    this.name = "AIStageError";
    this.stage = stage;
    this.status = status;
    this.diagnosticLogged = false;
  }
}

const DEFAULT_STAGE_STATUS = {
  DATABASE_CONNECTION: 503,
  EMBEDDING_GENERATION: 502,
  VECTOR_RETRIEVAL: 502,
  GROQ_GENERATION: 502,
  RESPONSE_SERIALIZATION: 500,
};

function safeDiagnosticMessage(stage, cause) {
  const status = Number.isInteger(cause?.status) ? cause.status : null;
  const code =
    typeof cause?.code === "string" && /^[A-Z0-9_]{1,32}$/i.test(cause.code)
      ? ` (${cause.code})`
      : "";

  if (stage === "REQUEST_VALIDATION") return "Request validation failed.";
  if (stage === "DATABASE_CONNECTION") {
    return `Neon database connection failed${code}.`;
  }
  if (stage === "EMBEDDING_GENERATION") {
    if (status === 401 || status === 403) return `Gemini rejected the request (HTTP ${status}).`;
    if (status) return `Gemini embedding request failed (HTTP ${status}).`;
    return "Gemini embedding configuration or request failed.";
  }
  if (stage === "VECTOR_RETRIEVAL") {
    return `PostgreSQL vector retrieval failed${code}.`;
  }
  if (stage === "GROQ_GENERATION") {
    if (status === 401 || status === 403) return `Groq rejected the request (HTTP ${status}).`;
    if (status) return `Groq chat request failed (HTTP ${status}).`;
    return "Groq chat request failed.";
  }
  if (stage === "RESPONSE_SERIALIZATION") return "Chat response serialization failed.";
  return "Unexpected Portfolio AI request failure.";
}

function getMissingModule(cause) {
  if (cause?.code !== "MODULE_NOT_FOUND" || typeof cause.message !== "string") {
    return null;
  }

  const missingModule = cause.message.match(/Cannot find module ['"]([^'"]+)['"]/)?.[1];
  if (
    !missingModule ||
    !/^(?:\.{1,2}\/)?[A-Za-z0-9@._/-]{1,160}$/.test(missingModule)
  ) {
    return null;
  }

  return missingModule;
}

export function reportAIStageFailure(stage, error, { requestId, status } = {}) {
  const stageError =
    error instanceof AIStageError
      ? error
      : new AIStageError(stage, "AI request failed.", {
          status: status || error?.status || DEFAULT_STAGE_STATUS[stage] || 500,
          cause: error,
        });

  if (!stageError.diagnosticLogged) {
    const cause = stageError.cause || error;
    console.error(
      JSON.stringify({
        event: "portfolio_ai_stage_failure",
        stage: stageError.stage,
        requestId: requestId || null,
        errorName: cause?.name || "Error",
        message: safeDiagnosticMessage(stageError.stage, cause),
        errorCode:
          typeof cause?.code === "string" &&
          /^[A-Z0-9_]{1,32}$/i.test(cause.code)
            ? cause.code
            : null,
        missingModule: getMissingModule(cause),
        providerStatus: Number.isInteger(cause?.status) ? cause.status : null,
        httpStatus: stageError.status,
      })
    );
    stageError.diagnosticLogged = true;
  }

  return stageError;
}

export function publicAIError(stageError) {
  if (stageError.status === 429) {
    return "Too many requests. Please wait a moment before trying again.";
  }

  if (stageError.stage === "REQUEST_VALIDATION") {
    return "Invalid request. Please provide a valid message.";
  }

  if (stageError.stage === "EMBEDDING_GENERATION") {
    return stageError.status === 503
      ? "The knowledge search service is not configured correctly."
      : "The knowledge search service is temporarily unavailable.";
  }

  if (stageError.stage === "DATABASE_CONNECTION" || stageError.stage === "VECTOR_RETRIEVAL") {
    return "The knowledge service is temporarily unavailable.";
  }

  if (stageError.stage === "GROQ_GENERATION") {
    return stageError.status === 503
      ? "The AI response service is not configured correctly."
      : "The AI response service is temporarily unavailable.";
  }

  return "The assistant could not process this request. Please try again.";
}
