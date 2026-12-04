import { z } from "zod";

export const articleSchema = z.object({
  title: z.string().trim().min(3, "Título muy corto"),
  slug: z
    .string()
    .trim()
    .min(3)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug en minúsculas y guiones"),
  excerpt: z
    .string()
    .trim()
    .min(10, "El resumen debe tener al menos 10 caracteres")
    .max(320, "El resumen no puede superar 320 caracteres"),
  body: z.string().trim().min(20, "El texto debe tener al menos 20 caracteres"),
  coverImage: z.string().url("Subí una imagen de portada"),
  published: z.boolean(),
});

export type ArticleFormData = z.infer<typeof articleSchema>;
