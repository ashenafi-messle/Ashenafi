import { prisma } from "../db/index.js";
import { toSlug } from "../security/validation.js";

export async function listTags() {
  return prisma.knowledgeTag.findMany({ orderBy: { name: "asc" } });
}

export async function createTag({ name, slug }) {
  const finalSlug = slug || toSlug(name);
  return prisma.knowledgeTag.upsert({
    where: { slug: finalSlug },
    update: { name },
    create: { name, slug: finalSlug },
  });
}

export async function deleteTag(id) {
  return prisma.knowledgeTag.delete({ where: { id } });
}
