export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export const SUPPORTED_MIME_TYPES = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "text/plain": "TXT",
  "text/markdown": "Markdown",
  "text/csv": "CSV",
  "application/json": "JSON",
};

export const PROCESSING_STATUSES = [
  "UPLOADED",
  "PROCESSING",
  "NEEDS_REVIEW",
  "APPROVED",
  "PUBLISHED",
  "FAILED",
  "ARCHIVED",
];

export function validateUploadFile({ name, mimeType, size }) {
  if (!name || typeof name !== "string") {
    return { valid: false, error: "File name is missing." };
  }
  if (!size || size <= 0) {
    return { valid: false, error: "File is empty." };
  }
  if (size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: "File exceeds the 10 MB upload limit." };
  }
  const lower = name.toLowerCase();
  const extAllowed = [".pdf", ".docx", ".txt", ".md", ".csv", ".json"].some((ext) =>
    lower.endsWith(ext)
  );
  if (!SUPPORTED_MIME_TYPES[mimeType] && !extAllowed) {
    return {
      valid: false,
      error: "Unsupported file format. Allowed: PDF, DOCX, TXT, Markdown, CSV, JSON.",
    };
  }
  return { valid: true };
}

export function normalizeText(raw = "") {
  return String(raw)
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function createKnowledgeChunks(text, { maxChunkChars = 1200, overlap = 150 } = {}) {
  const cleaned = normalizeText(text);
  if (!cleaned) return [];

  const chunks = [];
  let cursor = 0;
  let index = 0;

  while (cursor < cleaned.length) {
    const end = Math.min(cursor + maxChunkChars, cleaned.length);
    const slice = cleaned.slice(cursor, end).trim();
    if (slice.length > 0) {
      chunks.push({
        chunkIndex: index++,
        content: slice,
        tokenCount: Math.ceil(slice.length / 4),
      });
    }
    if (end >= cleaned.length) break;
    cursor = Math.max(0, end - overlap);
  }

  return chunks;
}

export async function extractDocumentText({ buffer, mimeType, fileName = "" }) {
  const lower = fileName.toLowerCase();
  if (
    mimeType === "text/plain" ||
    mimeType === "text/markdown" ||
    mimeType === "text/csv" ||
    lower.endsWith(".txt") ||
    lower.endsWith(".md") ||
    lower.endsWith(".csv")
  ) {
    return normalizeText(buffer.toString("utf-8"));
  }
  if (mimeType === "application/json" || lower.endsWith(".json")) {
    const parsed = JSON.parse(buffer.toString("utf-8"));
    return normalizeText(JSON.stringify(parsed, null, 2));
  }
  if (mimeType === "application/pdf" || lower.endsWith(".pdf")) {
    const pdfModule = await import("pdf-parse");
    const pdf = pdfModule.default || pdfModule;
    const parsed = await pdf(buffer);
    return normalizeText(parsed.text || "");
  }
  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lower.endsWith(".docx")
  ) {
    const mammoth = await import("mammoth");
    const parsed = await mammoth.extractRawText({ buffer });
    return normalizeText(parsed.value || "");
  }
  throw new Error("Unsupported document format.");
}

export function validateManualEntry({ title, content, category }) {
  if (!title || String(title).trim().length < 2) {
    return { valid: false, error: "Please provide a knowledge title (at least 2 characters)." };
  }
  if (!category || !String(category).trim()) {
    return { valid: false, error: "Please select a knowledge category." };
  }
  if (!content || String(content).trim().length < 20) {
    return { valid: false, error: "Please provide knowledge content (at least 20 characters)." };
  }
  return { valid: true };
}

/**
 * Prepares normalized text and chunks for a manual knowledge entry so it flows
 * through the same downstream indexing and review pipeline as uploaded files.
 */
export function prepareManualKnowledge(entry) {
  const normalized = normalizeText(entry.content);
  const chunks = createKnowledgeChunks(normalized);
  return {
    sourceType: "MANUAL",
    title: String(entry.title).trim(),
    description: entry.description ? String(entry.description).trim() : null,
    sourceReference: entry.sourceReference ? String(entry.sourceReference).trim() : null,
    extractedText: normalized,
    chunks,
  };
}
