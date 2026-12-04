import type { DocumentData } from "firebase-admin/firestore";
import type { Article } from "@/types/article";

export const ARTICLES_COLLECTION = "articles";

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asIso(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  if (typeof value === "object" && value !== null && "toDate" in value) {
    const date = (value as { toDate: () => Date }).toDate();
    if (date instanceof Date && !Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }
  return undefined;
}

export function mapFirestoreArticle(id: string, data: DocumentData): Article {
  return {
    id,
    title: asString(data.title),
    slug: asString(data.slug),
    excerpt: asString(data.excerpt),
    body: asString(data.body),
    coverImage: asString(data.coverImage),
    published: data.published === true,
    createdAt: asIso(data.createdAt),
    updatedAt: asIso(data.updatedAt),
  };
}

export function articleToFirestore(data: Omit<Article, "id" | "createdAt" | "updatedAt">): DocumentData {
  return {
    title: data.title.trim(),
    slug: data.slug.trim(),
    excerpt: data.excerpt.trim(),
    body: data.body.trim(),
    coverImage: data.coverImage.trim(),
    published: data.published === true,
  };
}
