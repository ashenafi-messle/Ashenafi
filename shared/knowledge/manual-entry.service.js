import { prisma } from "../db/index.js";
import { prepareManualKnowledge } from "../documents/pipeline.js";

export async function createManualEntry(input) {
  const prepared = prepareManualKnowledge(input);
  const status = input.saveAsDraft ? "UPLOADED" : "NEEDS_REVIEW";

  return prisma.$transaction(async (tx) => {
    const doc = await tx.knowledgeDocument.create({
      data: {
        title: prepared.title,
        description: prepared.description,
        sourceType: "MANUAL",
        sourceReference: prepared.sourceReference,
        extractedText: prepared.extractedText,
        categoryId: input.categoryId || null,
        status,
        isPublished: false,
        version: 1,
        chunks: {
          create: prepared.chunks.map((c) => ({
            chunkIndex: c.chunkIndex,
            content: c.content,
            tokenCount: c.tokenCount,
          })),
        },
        jobs: {
          create: {
            stage: "CHUNK_GENERATION",
            status: "COMPLETED",
            attempts: 1,
            startedAt: new Date(),
            completedAt: new Date(),
          },
        },
      },
      include: { chunks: { select: { id: true, chunkIndex: true } } },
    });

    await tx.knowledgeActivityLog.create({
      data: {
        action: "MANUAL_ENTRY_CREATED",
        entityType: "KnowledgeDocument",
        entityId: doc.id,
        summary: `Created manual knowledge entry "${doc.title}" (${doc.chunks.length} chunks)`,
      },
    });

    return doc;
  });
}
