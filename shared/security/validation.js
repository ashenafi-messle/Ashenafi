import { z } from "zod";

export const slugSchema = z
  .string()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers, and hyphens.");

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema.optional(),
  description: z.string().trim().max(300).optional().nullable(),
});

export const tagInputSchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: slugSchema.optional(),
});

export const manualEntrySchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(500).optional().nullable(),
  content: z.string().trim().min(20).max(50000),
  categoryId: z.string().trim().optional().nullable(),
  sourceReference: z.string().trim().max(300).optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
  saveAsDraft: z.boolean().optional(),
});

export const documentUpdateSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(500).optional().nullable(),
  categoryId: z.string().trim().optional().nullable(),
  extractedText: z.string().trim().max(50000).optional(),
  status: z
    .enum(["UPLOADED", "PROCESSING", "NEEDS_REVIEW", "APPROVED", "PUBLISHED", "FAILED", "ARCHIVED"])
    .optional(),
  isPublished: z.boolean().optional(),
});

export function toSlug(input = "") {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
