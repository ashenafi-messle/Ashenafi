import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  AIStageError,
  generateAssistantResponse,
  publicAIError,
  reportAIStageFailure,
} from "@shared/ai";
import { checkRateLimit } from "@/lib/ai/rate-limit";

export const runtime = "nodejs";

const MAX_MESSAGE_LENGTH = 1500;
const MAX_HISTORY_MESSAGES = 16;

function getClientIdentifier(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function validateHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim().length > 0
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, MAX_MESSAGE_LENGTH),
    }));
}

export async function POST(request) {
  const requestId = randomUUID();
  let stage = "REQUEST_VALIDATION";

  try {
    let body;
    try {
      body = await request.json();
    } catch {
      throw new AIStageError("REQUEST_VALIDATION", "Malformed JSON request.", {
        status: 400,
      });
    }

    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      throw new AIStageError("REQUEST_VALIDATION", "Missing message.", {
        status: 400,
      });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      throw new AIStageError("REQUEST_VALIDATION", "Message exceeds limit.", {
        status: 400,
      });
    }

    const rate = checkRateLimit(getClientIdentifier(request));
    if (!rate.allowed) {
      throw new AIStageError("REQUEST_VALIDATION", "Request rate limit reached.", {
        status: 429,
      });
    }

    const history = validateHistory(body?.history);
    stage = "GROQ_GENERATION";
    const result = await generateAssistantResponse({
      message,
      history,
      includeUnpublished: false,
      requestId,
    });

    stage = "RESPONSE_SERIALIZATION";
    try {
      return NextResponse.json({
        reply: result.reply,
        model: result.model,
        grounded: result.grounded,
        sources: result.sources,
        knowledgePopulated: result.grounded,
      });
    } catch (error) {
      throw reportAIStageFailure("RESPONSE_SERIALIZATION", error, { requestId });
    }
  } catch (error) {
    const failure =
      error instanceof AIStageError
        ? error
        : reportAIStageFailure(stage, error, { requestId });

    if (!failure.diagnosticLogged) {
      reportAIStageFailure(failure.stage, failure, { requestId });
    }

    const headers =
      failure.status === 429
        ? { "Retry-After": "60" }
        : undefined;
    return NextResponse.json(
      { error: publicAIError(failure), requestId },
      { status: failure.status, headers }
    );
  }
}
