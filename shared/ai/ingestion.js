import { randomUUID } from "node:crypto";
import { getDb } from "../db/client.js";
import { chunkKnowledgeText } from "./chunking.js";
import { generateDocumentEmbeddings } from "./embeddings.js";

export async function processDocumentIngestion(documentId, { force = false } = {}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not configured.");

  const document = await db.knowledgeDocument.findUnique({
    where: { id: documentId },
    include: { category: true },
  });
  if (!document) throw new Error("Document not found.");
  if (document.status === "ARCHIVED") {
    return { documentId, skipped: true, reason: "ARCHIVED" };
  }
  if (document.status === "PROCESSING" && !force) {
    return { documentId, skipped: true, reason: "ALREADY_PROCESSING" };
  }

  const job = await db.documentProcessingJob.create({
    data: {
      documentId,
      stage: "EMBEDDING_INGESTION",
      status: "PROCESSING",
      attempts: 1,
      startedAt: new Date(),
    },
  });

  try {
    await db.knowledgeDocument.update({
      where: { id: documentId },
      data: { status: "PROCESSING", processingError: null },
    });

    const text = String(document.extractedText || "").trim();
    if (!text) throw new Error("Document has no extracted text.");

    const chunks = chunkKnowledgeText(text);
    if (!chunks.length) throw new Error("Document produced no usable chunks.");

    const vectors = await generateDocumentEmbeddings(chunks.map((chunk) => chunk.content));

    await db.$transaction(
      async (tx) => {
        await tx.knowledgeChunk.deleteMany({ where: { documentId } });
        for (let i = 0; i < chunks.length; i += 1) {
          await tx.$executeRaw`
            INSERT INTO "KnowledgeChunk"
              ("id", "documentId", "chunkIndex", "heading", "content", "tokenCount", "metadata", "embedding", "createdAt")
            VALUES
              (${`ck_${documentId}_${i}_${randomUUID()}`}, ${documentId}, ${i},
               ${chunks[i].heading}, ${chunks[i].content}, ${chunks[i].tokenCount},
               ${JSON.stringify(chunks[i].metadata)}::jsonb,
               ${`[${vectors[i].join(",")}]`}::vector,
               NOW())
          `;
        }
        await tx.knowledgeDocument.update({
          where: { id: documentId },
          data: {
            status:
              document.status === "APPROVED" || document.status === "PUBLISHED"
                ? document.status
                : "NEEDS_REVIEW",
            processingError: null,
          },
        });
      },
      {
        maxWait: 10000,
        timeout: 25000,
      }
    );
    await db.documentProcessingJob.update({
      where: { id: job.id },
      data: { status: "COMPLETED", completedAt: new Date(), attempts: 1 },
    });

    return { documentId, processed: true, chunks: chunks.length, embeddings: vectors.length };
  } catch (error) {
    await db.knowledgeDocument.update({
      where: { id: documentId },
      data: { processingError: error.message, status: "FAILED" },
    });
    await db.documentProcessingJob.update({
      where: { id: job.id },
      data: { status: "FAILED", error: error.message, completedAt: new Date() },
    });
    throw error;
  }
}

export async function runBackfill({ limit = 25, force = false } = {}) {
  const db = getDb();
  if (!db) throw new Error("DATABASE_URL is not configured.");

  const boundedLimit = Math.min(Math.max(Number(limit) || 25, 1), 100);
  const candidates = await db.$queryRaw`
    SELECT d.id
    FROM "KnowledgeDocument" d
    WHERE d.status <> 'ARCHIVED'
      AND d."extractedText" IS NOT NULL
      AND (
        NOT EXISTS (
          SELECT 1 FROM "KnowledgeChunk" c WHERE c."documentId" = d.id
        )
        OR EXISTS (
          SELECT 1 FROM "KnowledgeChunk" c
          WHERE c."documentId" = d.id AND c.embedding IS NULL
        )
      )
    ORDER BY d."updatedAt" ASC
    LIMIT ${boundedLimit}
  `;
  const ids = candidates.map(({ id }) => id);
  const documents = ids.length
    ? await db.knowledgeDocument.findMany({ where: { id: { in: ids } } })
    : [];
  const documentById = new Map(documents.map((document) => [document.id, document]));

  const results = [];
  for (const document of documents) {
    try {
      const current = documentById.get(document.id);
      if (!current) continue;
      if (current.status === "ARCHIVED") {
        results.push({ documentId: current.id, skipped: true, reason: "ARCHIVED" });
        continue;
      }
      results.push(await processDocumentIngestion(current.id, { force }));
    } catch (error) {
      results.push({ documentId: document.id, failed: true, error: error.message });
    }
  }

  return {
    discovered: documents.length,
    processed: results.filter((item) => item.processed).length,
    skipped: results.filter((item) => item.skipped).length,
    failed: results.filter((item) => item.failed).length,
    results,
  };
}
