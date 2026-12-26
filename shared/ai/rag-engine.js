import { retrieveKnowledge } from "./retrieval.js";
import { buildSystemPrompt } from "./system-prompt.js";
import { createGroqChatCompletion } from "./groq-client.js";
import { formatSources } from "./citations.js";
import { reportAIStageFailure } from "./diagnostics.js";

export async function generateAssistantResponse({
  message,
  history = [],
  includeUnpublished = false,
  limit = 6,
  requestId,
}) {
  const startedAt = Date.now();
  const retrieval = await retrieveKnowledge(message, {
    includeUnpublished,
    limit,
    requestId,
  });

  let systemPrompt;
  try {
    systemPrompt = buildSystemPrompt({
      hasVerifiedKnowledge: retrieval.hasVerifiedKnowledge,
      contextText: retrieval.contextText,
      mode: includeUnpublished ? "admin_preview" : "public",
    });
  } catch (error) {
    throw reportAIStageFailure("GROQ_GENERATION", error, { requestId });
  }

  let completion;
  try {
    completion = await createGroqChatCompletion({
      systemPrompt,
      messages: [...history, { role: "user", content: message }],
    });
  } catch (error) {
    throw reportAIStageFailure("GROQ_GENERATION", error, { requestId });
  }
  const { reply, model } = completion;
  let sources;
  try {
    sources = formatSources(retrieval.chunks);
  } catch (error) {
    throw reportAIStageFailure("RESPONSE_FORMATTING", error, { requestId });
  }

  return {
    reply,
    model,
    grounded: retrieval.hasVerifiedKnowledge,
    sources,
    durationMs: Date.now() - startedAt,
  };
}
