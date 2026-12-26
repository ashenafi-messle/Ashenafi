export class EmbeddingConfigurationError extends Error {
  constructor(message = "A real embedding provider is not configured.") {
    super(message);
    this.name = "EmbeddingConfigurationError";
    this.status = 503;
  }
}

export class EmbeddingProviderError extends Error {
  constructor(message, status = 502, providerStatus = null) {
    super(message);
    this.name = "EmbeddingProviderError";
    this.status = status;
    this.providerStatus = providerStatus;
  }
}

export function getEmbeddingProviderConfig() {
  const provider = (process.env.EMBEDDING_PROVIDER || "openai").trim().toLowerCase();
  const dimensions = Number(process.env.EMBEDDING_DIMENSIONS || 1536);

  if (provider === "google") {
    return {
      provider,
      apiKey: process.env.GEMINI_API_KEY?.trim() || "",
      model: process.env.EMBEDDING_MODEL?.trim() || "gemini-embedding-001",
      dimensions,
    };
  }

  if (provider === "openai") {
    const apiKey =
      process.env.OPENAI_API_KEY?.trim() ||
      (process.env.EMBEDDING_API_KEY?.trim() &&
      !process.env.EMBEDDING_API_KEY.includes("your_embedding_api_key")
        ? process.env.EMBEDDING_API_KEY.trim()
        : "");
    const isOpenAICompatible =
      Boolean(process.env.OPENAI_API_KEY?.trim()) ||
      (!process.env.EMBEDDING_API_URL?.trim() && Boolean(apiKey));

    return {
      provider,
      apiKey,
      apiUrl:
        process.env.EMBEDDING_API_URL?.trim() ||
        (isOpenAICompatible ? "https://api.openai.com/v1/embeddings" : ""),
      model:
        process.env.EMBEDDING_MODEL?.trim() &&
        !process.env.EMBEDDING_MODEL.includes("your_embedding_model")
          ? process.env.EMBEDDING_MODEL.trim()
          : "text-embedding-3-small",
      dimensions,
    };
  }

  throw new EmbeddingConfigurationError(
    `Unsupported EMBEDDING_PROVIDER "${provider}". Use "google" or "openai".`
  );
}
