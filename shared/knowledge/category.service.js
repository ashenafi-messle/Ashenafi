import { prisma } from "../db/index.js";
import { toSlug } from "../security/validation.js";

export async function listCategories() {
  return prisma.knowledgeCategory.findMany({ orderBy: { name: "asc" } });
}

export async function createCategory({ name, slug, description = null }) {
  const finalSlug = slug || toSlug(name);
  return prisma.knowledgeCategory.create({
    data: { name, slug: finalSlug, description },
  });
}

export async function updateCategory(id, data) {
  return prisma.knowledgeCategory.update({ where: { id }, data });
}

export async function deleteCategory(id) {
  return prisma.knowledgeCategory.delete({ where: { id } });
}
