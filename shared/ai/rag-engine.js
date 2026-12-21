import { retrieveKnowledge } from "./retrieval.js";
import { buildSystemPrompt } from "./system-prompt.js";
import { createGroqChatCompletion } from "./groq-client.js";
import { formatSources } from "./citations.js";

export async function generateAssistantResponse({
  message,
  history = [],
  includeUnpublished = false,
  limit = 6,
}) {
  const startedAt = Date.now();
  const retrieval = await retrieveKnowledge(message, {
    includeUnpublished,
    limit,
  });

  const systemPrompt = buildSystemPrompt({
    hasVerifiedKnowledge: retrieval.hasVerifiedKnowledge,
    contextText: retrieval.contextText,
    mode: includeUnpublished ? "admin_preview" : "public",
  });

  const { reply, model } = await createGroqChatCompletion({
    systemPrompt,
    messages: [...history, { role: "user", content: message }],
  });

  return {
    reply,
    model,
    grounded: retrieval.hasVerifiedKnowledge,
    sources: formatSources(retrieval.chunks),
    durationMs: Date.now() - startedAt,
  };
}
