import { z } from "zod";

export const signInSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
});

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1).max(120),
});

export const renameDocumentSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(120),
});

export const shareDocumentSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email().max(120),
});

export const autosaveDocumentSchema = z.object({
  id: z.string().uuid(),
  content: z.record(z.string(), z.unknown()),
});

export const uploadDocumentSchema = z.object({
  title: z.string().trim().min(1).max(120),
  content: z.string().trim().min(1).max(100_000),
});
