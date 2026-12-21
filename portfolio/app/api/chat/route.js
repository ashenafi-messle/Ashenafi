import { NextResponse } from "next/server";
import { generateAssistantResponse } from "@shared/ai";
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
  try {
    const clientId = getClientIdentifier(request);
    const rate = checkRateLimit(clientId);

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many requests. Please wait a moment before sending another message.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds || 60) },
        }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const message =
      typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { error: "Please enter a message before sending." },
        { status: 400 }
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        {
          error: `Message is too long. Please keep it under ${MAX_MESSAGE_LENGTH} characters.`,
        },
        { status: 400 }
      );
    }

    const history = validateHistory(body?.history);
    const result = await generateAssistantResponse({
      message,
      history,
      includeUnpublished: false,
    });

    return NextResponse.json({
      reply: result.reply,
      model: result.model,
      grounded: result.grounded,
      sources: result.sources,
      knowledgePopulated: result.grounded,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error?.message || "Something went wrong while processing your request." },
      { status: error?.status || 500 }
    );
  }
}
