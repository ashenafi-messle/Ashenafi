const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";

export async function createGroqChatCompletion({ systemPrompt, messages }) {
  const apiKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || DEFAULT_MODEL;

  if (!apiKey || !apiKey.trim()) {
    const err = new Error(
      "GROQ_API_KEY is not configured on the server."
    );
    err.status = 503;
    throw err;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        temperature: 0.4,
        max_tokens: 900,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const err = new Error(
        res.status === 429
          ? "AI provider rate limit reached. Please retry shortly."
          : res.status === 401 || res.status === 403
            ? "AI provider authentication failed."
            : "AI provider returned an error."
      );
      err.status =
        res.status === 429
          ? 429
          : res.status === 401 || res.status === 403
            ? 503
            : 502;
      err.providerStatus = res.status;
      throw err;
    }

    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      const err = new Error("Empty response from AI provider.");
      err.status = 502;
      err.providerStatus = res.status;
      throw err;
    }
    return { reply, model };
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutError = new Error("AI provider request timed out.");
      timeoutError.status = 504;
      throw timeoutError;
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
