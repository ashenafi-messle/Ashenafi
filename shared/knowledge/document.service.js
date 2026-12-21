import { prisma } from "../db/index.js";

export async function listDocuments({ status, sourceType, categoryId, take = 50 } = {}) {
  return prisma.knowledgeDocument.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(sourceType ? { sourceType } : {}),
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take,
    include: {
      category: true,
      tags: { include: { tag: true } },
      _count: { select: { chunks: true } },
    },
  });
}

export async function getDocumentById(id) {
  return prisma.knowledgeDocument.findUnique({
    where: { id },
    include: {
      category: true,
      tags: { include: { tag: true } },
      chunks: { orderBy: { chunkIndex: "asc" } },
      jobs: { orderBy: { createdAt: "desc" } },
    },
  });
}

export async function updateDocument(id, data) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.knowledgeDocument.update({ where: { id }, data });
    await tx.knowledgeActivityLog.create({
      data: {
        action: "DOCUMENT_UPDATED",
        entityType: "KnowledgeDocument",
        entityId: id,
        summary: `Updated document "${updated.title}"`,
      },
    });
    return updated;
  });
}

export async function setDocumentPublication(id, publish) {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.knowledgeDocument.update({
      where: { id },
      data: {
        isPublished: publish,
        status: publish ? "PUBLISHED" : "APPROVED",
        publishedAt: publish ? new Date() : null,
      },
    });
    await tx.knowledgeActivityLog.create({
      data: {
        action: publish ? "DOCUMENT_PUBLISHED" : "DOCUMENT_UNPUBLISHED",
        entityType: "KnowledgeDocument",
        entityId: id,
        summary: `${publish ? "Published" : "Unpublished"} "${updated.title}"`,
      },
    });
    return updated;
  });
}

export async function deleteDocument(id) {
  return prisma.$transaction(async (tx) => {
    const deleted = await tx.knowledgeDocument.delete({ where: { id } });
    await tx.knowledgeActivityLog.create({
      data: {
        action: "DOCUMENT_DELETED",
        entityType: "KnowledgeDocument",
        entityId: id,
        summary: `Deleted document "${deleted.title}"`,
      },
    });
    return deleted;
  });
}
