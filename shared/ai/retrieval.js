import { getDb } from "../db/client.js";
import { generateEmbedding } from "./embeddings.js";
import { reportAIStageFailure } from "./diagnostics.js";

/**
 * Retrieves relevant knowledge chunks from PostgreSQL (with pgvector when configured).
 * Public mode strictly enforces isPublished = true and status = 'PUBLISHED'.
 */
export async function retrieveKnowledge(
  query,
  {
    includeUnpublished = false,
    limit = Number(process.env.RAG_TOP_K || 5),
    threshold = Number(process.env.RAG_SIMILARITY_THRESHOLD || 0.60),
    requestId,
  } = {}
) {
  let db;
  try {
    db = getDb();
    if (!db) {
      const error = new Error("DATABASE_URL is not configured.");
      error.status = 503;
      throw error;
    }
    await db.$connect();
  } catch (error) {
    throw reportAIStageFailure("DATABASE_CONNECTION", error, { requestId });
  }

  let embedding;
  try {
    embedding = await generateEmbedding(query);
  } catch (error) {
    throw reportAIStageFailure("EMBEDDING_GENERATION", error, { requestId });
  }

  if (embedding) {
    const vectorLiteral = `[${embedding.join(",")}]`;
    let rows;
    try {
      rows = await db.$queryRaw`
      SELECT c.id, c."documentId", c.content, c.heading,
             d.title AS "documentTitle", d.status, d."isPublished",
             cat.name AS "categoryName",
             1 - (c.embedding <=> ${vectorLiteral}::vector) AS score
      FROM "KnowledgeChunk" c
      JOIN "KnowledgeDocument" d ON d.id = c."documentId"
      LEFT JOIN "KnowledgeCategory" cat ON cat.id = d."categoryId"
      WHERE c.embedding IS NOT NULL
        AND (
          (${includeUnpublished}::boolean AND d.status IN ('PUBLISHED', 'APPROVED', 'NEEDS_REVIEW'))
          OR
          (NOT ${includeUnpublished}::boolean AND d."isPublished" = true AND d.status = 'PUBLISHED')
        )
        AND (1 - (c.embedding <=> ${vectorLiteral}::vector)) >= ${threshold}
      ORDER BY c.embedding <=> ${vectorLiteral}::vector
      LIMIT ${limit}
      `;
    } catch (error) {
      throw reportAIStageFailure("KNOWLEDGE_RETRIEVAL", error, { requestId });
    }

    const chunks = Array.isArray(rows) ? rows : [];
    return {
      chunks,
      hasVerifiedKnowledge: chunks.length > 0,
      contextText:
        chunks.length > 0
          ? chunks
              .map(
                (c, i) =>
                  `[Source ${i + 1}: ${c.documentTitle} | score=${Number(
                    c.score || 0
                  ).toFixed(3)}]\n${c.content}`
              )
              .join("\n\n")
          : "NO_MATCHING_KNOWLEDGE_FOUND",
    };
  }

  return {
    chunks: [],
    hasVerifiedKnowledge: false,
    contextText: "NO_VERIFIED_KNOWLEDGE_PUBLISHED_YET",
  };
}
