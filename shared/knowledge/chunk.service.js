import { prisma } from "../db/index.js";
import { createKnowledgeChunks } from "../documents/pipeline.js";

export async function replaceDocumentChunks(documentId, text) {
  const chunks = createKnowledgeChunks(text);
  return prisma.$transaction(async (tx) => {
    await tx.knowledgeChunk.deleteMany({ where: { documentId } });
    if (chunks.length === 0) return [];
    await tx.knowledgeChunk.createMany({
      data: chunks.map((c) => ({
        documentId,
        chunkIndex: c.chunkIndex,
        content: c.content,
        tokenCount: c.tokenCount,
      })),
    });
    return tx.knowledgeChunk.findMany({
      where: { documentId },
      orderBy: { chunkIndex: "asc" },
    });
  });
}

export async function listDocumentChunks(documentId) {
  return prisma.knowledgeChunk.findMany({
    where: { documentId },
    orderBy: { chunkIndex: "asc" },
  });
}
