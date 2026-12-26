import {
  EmbeddingConfigurationError,
  EmbeddingProviderError,
  getEmbeddingProviderConfig,
} from "./embedding-provider.js";

const GOOGLE_BATCH_SIZE = 100;
const OPENAI_BATCH_SIZE = 25;

function validateVector(vector, expectedDimensions) {
  if (!Array.isArray(vector) || vector.length !== expectedDimensions) {
    throw new EmbeddingProviderError(
      `Embedding provider returned ${Array.isArray(vector) ? vector.length : "an invalid"} dimensions; expected ${expectedDimensions}.`
    );
  }
  if (!vector.every((value) => typeof value === "number" && Number.isFinite(value))) {
    throw new EmbeddingProviderError("Embedding provider returned a non-numeric vector.");
  }
  return vector;
}

function statusOf(error) {
  return Number(error?.status || error?.code || error?.response?.status || 0);
}

async function requestGoogleEmbeddings(inputs, taskType, config) {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({
    apiKey: config.apiKey,
    httpOptions: { timeout: 30000 },
  });

  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await ai.models.embedContent({
        model: config.model,
        contents: inputs,
        config: {
          taskType,
          outputDimensionality: config.dimensions,
        },
      });
      const rows = response?.embeddings;
      if (!Array.isArray(rows) || rows.length !== inputs.length) {
        throw new EmbeddingProviderError("Gemini returned an incomplete embedding batch.");
      }
      return rows.map((row) => validateVector(row?.values, config.dimensions));
    } catch (error) {
      if (error instanceof EmbeddingProviderError) throw error;
      const status = statusOf(error);
      if ((status === 429 || status >= 500) && attempt < 2) {
        lastError = error;
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
        continue;
      }
      if (status === 401 || status === 403) {
        throw new EmbeddingProviderError(
          "Gemini authentication failed. Verify GEMINI_API_KEY.",
          503,
          status
        );
      }
      if (status === 429) {
        throw new EmbeddingProviderError("Gemini embedding rate limit reached.", 429, status);
      }
      if (status >= 500) {
        throw new EmbeddingProviderError(
          "Gemini embedding service is unavailable.",
          502,
          status
        );
      }
      if (error?.name === "TimeoutError" || error?.name === "AbortError") {
        throw new EmbeddingProviderError("Gemini embedding request timed out.", 504);
      }
      throw new EmbeddingProviderError(
        "Gemini embedding request failed.",
        502,
        status >= 100 && status <= 599 ? status : null
      );
    }
  }
  const providerStatus = statusOf(lastError);
  throw new EmbeddingProviderError(
    lastError ? "Gemini embedding retry limit reached." : "Gemini embedding request failed.",
    502,
    providerStatus >= 100 && providerStatus <= 599 ? providerStatus : null
  );
}

async function requestOpenAIEmbeddings(inputs, config) {
  if (!config.apiUrl) {
    throw new EmbeddingConfigurationError(
      "Configure OPENAI_API_KEY or a compatible EMBEDDING_API_URL and EMBEDDING_API_KEY."
    );
  }

  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch(config.apiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          input: inputs,
          dimensions: config.dimensions,
        }),
        signal: controller.signal,
      });

      if (res.status === 429 || res.status >= 500) {
        lastError = new EmbeddingProviderError(
          res.status === 429
            ? "Embedding provider rate limit reached."
            : "Embedding provider is unavailable.",
          res.status === 429 ? 429 : 502,
          res.status
        );
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }
      if (!res.ok) {
        throw new EmbeddingProviderError(
          res.status === 401 || res.status === 403
            ? "Embedding provider authentication failed."
            : "Embedding provider returned an error.",
          res.status === 401 || res.status === 403 ? 503 : 502,
          res.status
        );
      }

      const data = await res.json();
      const rows = Array.isArray(data?.data) ? data.data : [];
      if (rows.length !== inputs.length) {
        throw new EmbeddingProviderError("Embedding provider returned an incomplete batch.");
      }
      return rows
        .sort((a, b) => a.index - b.index)
        .map((row) => validateVector(row.embedding, config.dimensions));
    } catch (error) {
      if (error.name === "AbortError") {
        lastError = new EmbeddingProviderError("Embedding provider request timed out.", 504);
        if (attempt < 2) continue;
        throw lastError;
      }
      if (error instanceof EmbeddingProviderError) throw error;
      throw new EmbeddingProviderError("Unable to connect to the embedding provider.");
    } finally {
      clearTimeout(timeout);
    }
  }
  throw lastError || new EmbeddingProviderError("Embedding provider retry limit reached.");
}

async function requestEmbeddings(inputs, taskType) {
  const config = getEmbeddingProviderConfig();
  if (!config.apiKey) {
    throw new EmbeddingConfigurationError(
      config.provider === "google"
        ? "Configure GEMINI_API_KEY for Google embeddings."
        : "Configure OPENAI_API_KEY or a real compatible EMBEDDING_API_KEY."
    );
  }
  if (config.dimensions !== 1536) {
    throw new EmbeddingConfigurationError(
      "EMBEDDING_DIMENSIONS must remain 1536 because KnowledgeChunk.embedding is vector(1536)."
    );
  }

  if (config.provider === "google") {
    if (config.model !== "gemini-embedding-001") {
      throw new EmbeddingConfigurationError(
        "EMBEDDING_MODEL must be gemini-embedding-001 when EMBEDDING_PROVIDER=google."
      );
    }
    return requestGoogleEmbeddings(inputs, taskType, config);
  }
  return requestOpenAIEmbeddings(inputs, config);
}

export async function generateEmbedding(text) {
  const value = String(text || "").trim();
  if (!value) throw new EmbeddingConfigurationError("Cannot embed empty text.");
  const [vector] = await generateEmbeddings([value.slice(0, 8000)], {
    taskType: "RETRIEVAL_QUERY",
  });
  return vector;
}

export async function generateDocumentEmbeddings(texts) {
  return generateEmbeddings(texts, { taskType: "RETRIEVAL_DOCUMENT" });
}

export async function generateEmbeddings(texts, { taskType = "RETRIEVAL_DOCUMENT" } = {}) {
  const clean = texts.map((text) => String(text || "").trim()).filter(Boolean);
  if (!clean.length) return [];
  const vectors = [];
  const config = getEmbeddingProviderConfig();
  const batchSize = config.provider === "google" ? GOOGLE_BATCH_SIZE : OPENAI_BATCH_SIZE;
  for (let i = 0; i < clean.length; i += batchSize) {
    vectors.push(
      ...await requestEmbeddings(
        clean.slice(i, i + batchSize).map((text) => text.slice(0, 8000)),
        taskType
      )
    );
  }
  return vectors;
}
