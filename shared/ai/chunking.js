export function normalizeKnowledgeText(raw = "") {
  return String(raw)
    .replace(/\r\n?/g, "\n")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function chunkKnowledgeText(
  text,
  { chunkSize = Number(process.env.RAG_CHUNK_SIZE || 1000), overlap = Number(process.env.RAG_CHUNK_OVERLAP || 150), heading = null } = {}
) {
  const cleaned = normalizeKnowledgeText(text);
  if (!cleaned) return [];

  const chunks = [];
  let start = 0;
  let chunkIndex = 0;

  while (start < cleaned.length) {
    let end = Math.min(start + chunkSize, cleaned.length);
    if (end < cleaned.length) {
      const windowStart = Math.max(start, end - 200);
      const paragraph = cleaned.lastIndexOf("\n\n", end);
      const newline = cleaned.lastIndexOf("\n", end);
      const sentence = Math.max(
        cleaned.lastIndexOf(". ", end),
        cleaned.lastIndexOf("? ", end),
        cleaned.lastIndexOf("! ", end)
      );
      const candidate = [paragraph, newline, sentence].filter((position) => position >= windowStart).sort((a, b) => b - a)[0];
      if (candidate !== undefined) end = candidate + (cleaned[candidate] === "." ? 2 : 1);
    }

    const content = cleaned.slice(start, end).trim();
    if (content) {
      chunks.push({
        chunkIndex,
        heading,
        content,
        tokenCount: Math.ceil(content.length / 4),
        metadata: heading ? { heading } : {},
      });
      chunkIndex += 1;
    }

    if (end >= cleaned.length) break;
    start = Math.max(start + 1, end - overlap);
  }

  return chunks;
}
