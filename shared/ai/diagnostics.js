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
  KNOWLEDGE_RETRIEVAL: 502,
  VECTOR_RETRIEVAL: 502,
  GROQ_GENERATION: 502,
  RESPONSE_FORMATTING: 500,
  RESPONSE_SERIALIZATION: 500,
};

function sanitizeErrorMessage(message) {
  if (typeof message !== "string" || !message.trim()) return null;

  return message
    .replace(/(?:postgres(?:ql)?|mysql):\/\/[^\s"'`]+/gi, "[REDACTED_CONNECTION_URL]")
    .replace(
      /\b(DATABASE_URL|GEMINI_API_KEY|GROQ_API_KEY|OPENAI_API_KEY|EMBEDDING_API_KEY)\s*[:=]\s*[^\s,;]+/gi,
      "$1=[REDACTED]"
    )
    .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED]")
    .replace(/\b(?:gsk_[A-Za-z0-9]{16,}|AIza[A-Za-z0-9_-]{20,}|sk-[A-Za-z0-9]{16,})\b/g, "[REDACTED]")
    .replace(/\b(password|secret|token|authorization)\s*[:=]\s*[^\s,;]+/gi, "$1=[REDACTED]")
    .replace(/[\r\n\t]+/g, " ")
    .slice(0, 600);
}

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
  if (stage === "KNOWLEDGE_RETRIEVAL") {
    return `Knowledge retrieval failed${code}.`;
  }
  if (stage === "GROQ_GENERATION") {
    if (status === 401 || status === 403) return `Groq rejected the request (HTTP ${status}).`;
    if (status) return `Groq chat request failed (HTTP ${status}).`;
    return "Groq chat request failed.";
  }
  if (stage === "RESPONSE_FORMATTING") return "Chat response formatting failed.";
  if (stage === "RESPONSE_SERIALIZATION") return "Chat response serialization failed.";
  return "Unexpected Portfolio AI request failure.";
}

function getErrorChain(error) {
  const chain = [];
  const seen = new Set();
  let current = error;
  while (current && !seen.has(current) && chain.length < 5) {
    chain.push(current);
    seen.add(current);
    current = current.cause;
  }
  return chain;
}

function sanitizeMissingModule(specifier) {
  if (typeof specifier !== "string") return null;

  const isRelativeSpecifier =
    /^(?:\.{1,2}\/)[A-Za-z0-9._/-]+$/.test(specifier);
  const isPackageSpecifier =
    /^(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(
      specifier
    );
  if (isRelativeSpecifier || isPackageSpecifier) return specifier;

  const normalized = specifier.replace(/\\/g, "/");
  const nodeModulesIndex = normalized.lastIndexOf("/node_modules/");
  if (nodeModulesIndex >= 0) {
    const packagePath = normalized.slice(nodeModulesIndex + "/node_modules/".length);
    return /^(?:@[A-Za-z0-9._-]+\/)?[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(
      packagePath
    )
      ? packagePath
      : null;
  }

  const workspaceMatch = normalized.match(
    /(?:^|\/)(shared|portfolio|admin)\/([A-Za-z0-9._/-]+)$/
  );
  if (workspaceMatch) {
    const relativePath = `${workspaceMatch[1]}/${workspaceMatch[2]}`;
    return relativePath
      .split("/")
      .every((part) => part !== "." && part !== "..")
      ? relativePath
      : null;
  }

  return null;
}

function getMissingModule(errorChain) {
  for (const error of errorChain) {
    if (
      !["MODULE_NOT_FOUND", "ERR_MODULE_NOT_FOUND"].includes(error?.code) ||
      typeof error.message !== "string"
    ) {
      continue;
    }

    const specifier = error.message.match(
      /Cannot find (?:module|package) ['"]([^'"]+)['"]/
    )?.[1];
    const safeSpecifier = sanitizeMissingModule(specifier);
    if (safeSpecifier) return safeSpecifier;
  }
  return null;
}

function safeModulePath(value) {
  if (typeof value !== "string") return null;
  const normalized = value.replace(/\\/g, "/").replace(/^file:\/+/, "");
  const packageIndex = normalized.lastIndexOf("/node_modules/");
  if (packageIndex >= 0) {
    const modulePath = normalized.slice(packageIndex + 1);
    return /^node_modules\/[A-Za-z0-9@._/-]+$/.test(modulePath)
      ? modulePath
      : null;
  }

  const workspaceMatch = normalized.match(
    /\/(shared|portfolio|admin)\/([A-Za-z0-9._/-]+?)(?::\d+(?::\d+)?)?$/
  );
  if (workspaceMatch) {
    return `${workspaceMatch[1]}/${workspaceMatch[2]}`;
  }

  const relativePath = normalized.replace(/:\d+(?::\d+)?$/, "");
  return /^(?:\.{1,2}\/)[A-Za-z0-9._/-]+$/.test(relativePath)
    ? relativePath
    : null;
}

function getSafeStack(error, missingModule) {
  if (typeof error?.stack !== "string") return null;
  const safeLines = [
    `${error.name || "Error"}: ${
      missingModule
        ? `Cannot find module '${missingModule}'.`
        : sanitizeErrorMessage(error.message) || "AI request failed."
    }`,
  ];

  for (const line of error.stack.split(/\r?\n/).slice(1, 8)) {
    const pathMatches = line.match(
      /(?:file:\/\/)?(?:[A-Za-z]:)?[\\/][^\s)]+/g
    );
    if (!pathMatches?.length) continue;

    let safeLine = line;
    let hasSafePath = false;
    for (const pathMatch of pathMatches) {
      const safePath = safeModulePath(pathMatch);
      if (safePath) {
        safeLine = safeLine.replace(pathMatch, safePath);
        hasSafePath = true;
      } else {
        safeLine = safeLine.replace(pathMatch, "<runtime>");
      }
    }
    if (hasSafePath) safeLines.push(safeLine);
  }

  return safeLines;
}

function getSafeErrorMessage(error) {
  if (!error) return null;
  const errorChain = getErrorChain(error);
  const missingModule = getMissingModule(errorChain);
  if (missingModule) return `Cannot find module '${missingModule}'.`;
  return sanitizeErrorMessage(
    errorChain.find((item) => typeof item?.message === "string")?.message
  );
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
    const errorChain = getErrorChain(cause);
    const rootCause = errorChain[errorChain.length - 1] || cause;
    const missingModule = getMissingModule(errorChain);
    const reportedError =
      errorChain.find((item) => getMissingModule([item])) ||
      errorChain.find((item) =>
        ["MODULE_NOT_FOUND", "ERR_MODULE_NOT_FOUND"].includes(item?.code)
      ) || rootCause;
    const errorMessage =
      missingModule
        ? `Cannot find module '${missingModule}'.`
        : sanitizeErrorMessage(reportedError?.message) ||
          safeDiagnosticMessage(stageError.stage, reportedError);
    const requireStack = Array.isArray(reportedError?.requireStack)
      ? reportedError.requireStack.map(safeModulePath).filter(Boolean)
      : [];
    const stack = getSafeStack(cause, missingModule);
    const moduleStack =
      reportedError === cause ? null : getSafeStack(reportedError, missingModule);
    const causeMissingModule = getMissingModule(getErrorChain(cause?.cause));
    const causeStack = getSafeStack(cause?.cause, causeMissingModule);
    const providerError = errorChain.find(
      (item) =>
        Number.isInteger(item?.providerStatus) ||
        Number.isInteger(item?.response?.status)
    );
    console.error(
      JSON.stringify({
        event: "portfolio_ai_stage_failure",
        stage: stageError.stage,
        requestId: requestId || null,
        errorName: reportedError?.name || cause?.name || "Error",
        message: errorMessage,
        errorMessage,
        errorCode:
          typeof reportedError?.code === "string" &&
          /^[A-Z0-9_]{1,32}$/i.test(reportedError.code)
            ? reportedError.code
            : null,
        missingModule,
        requireStack: requireStack.length > 0 ? requireStack : null,
        importContext:
          requireStack.length > 0
            ? requireStack.join(" <- ")
            : moduleStack && moduleStack.length > 1
              ? moduleStack.slice(1).join(" <- ")
              : stack && stack.length > 1
                ? stack.slice(1).join(" <- ")
                : causeStack && causeStack.length > 1
                  ? causeStack.slice(1).join(" <- ")
                  : null,
        stack,
        moduleStack,
        cause: getSafeErrorMessage(cause?.cause),
        causeCode:
          typeof cause?.cause?.code === "string" &&
          /^[A-Z0-9_]{1,32}$/i.test(cause.cause.code)
            ? cause.cause.code
            : null,
        causeStack,
        providerStatus: Number.isInteger(providerError?.providerStatus)
          ? providerError.providerStatus
          : Number.isInteger(providerError?.response?.status)
            ? providerError.response.status
            : null,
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

  if (
    stageError.stage === "DATABASE_CONNECTION" ||
    stageError.stage === "VECTOR_RETRIEVAL" ||
    stageError.stage === "KNOWLEDGE_RETRIEVAL"
  ) {
    return "The knowledge service is temporarily unavailable.";
  }

  if (stageError.stage === "GROQ_GENERATION") {
    return stageError.status === 503
      ? "The AI response service is not configured correctly."
      : "The AI response service is temporarily unavailable.";
  }

  return "The assistant could not process this request. Please try again.";
}
