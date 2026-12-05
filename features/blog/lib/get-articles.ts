import { getAdminFirestore, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import type { Article } from "@/types/article";
import {
  ARTICLES_COLLECTION,
  mapFirestoreArticle,
} from "@/features/blog/lib/firestore-mapper";

export { ARTICLES_COLLECTION };

function byNewest(a: Article, b: Article) {
  const dateA = a.createdAt ?? "";
  const dateB = b.createdAt ?? "";
  if (dateA !== dateB) return dateB.localeCompare(dateA);
  return a.title.localeCompare(b.title, "es");
}

export async function getPublishedArticles(): Promise<Article[]> {
  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminFirestore();
  if (!db) return [];

  try {
    const snapshot = await db
      .collection(ARTICLES_COLLECTION)
      .where("published", "==", true)
      .get();

    return snapshot.docs
      .map((doc) => mapFirestoreArticle(doc.id, doc.data()))
      .filter((article) => article.slug && article.title)
      .sort(byNewest);
  } catch (error) {
    console.error("[articles] no se pudieron listar", error);
    return [];
  }
}

export async function getPublishedArticleBySlug(slug: string): Promise<Article | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const db = getAdminFirestore();
  if (!db) return null;

  try {
    const snapshot = await db
      .collection(ARTICLES_COLLECTION)
      .where("slug", "==", slug)
      .where("published", "==", true)
      .limit(1)
      .get();

    if (snapshot.empty) return null;
    const doc = snapshot.docs[0]!;
    return mapFirestoreArticle(doc.id, doc.data());
  } catch (error) {
    console.error("[articles] no se pudo leer por slug", error);
    return null;
  }
}

export async function getAllArticlesAdmin(): Promise<Article[]> {
  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminFirestore();
  if (!db) return [];

  try {
    const snapshot = await db.collection(ARTICLES_COLLECTION).get();
    return snapshot.docs
      .map((doc) => mapFirestoreArticle(doc.id, doc.data()))
      .sort(byNewest);
  } catch (error) {
    console.error("[articles] no se pudieron listar (admin)", error);
    return [];
  }
}

export async function getArticleByIdAdmin(id: string): Promise<Article | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const db = getAdminFirestore();
  if (!db) return null;
  try {
    const doc = await db.collection(ARTICLES_COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return mapFirestoreArticle(id, doc.data()!);
  } catch (error) {
    console.error("[articles] no se pudo leer por id", error);
    return null;
  }
}
