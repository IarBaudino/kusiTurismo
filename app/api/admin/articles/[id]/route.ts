import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/require-admin-api";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { articleSchema } from "@/schemas/article";
import {
  articleToFirestore,
  mapFirestoreArticle,
  ARTICLES_COLLECTION,
} from "@/features/blog/lib/firestore-mapper";
import { getArticleByIdAdmin } from "@/features/blog/lib/get-articles";

const publishedToggleSchema = z.object({ published: z.boolean() });

type RouteContext = { params: Promise<{ id: string }> };

function revalidateArticle(slug: string) {
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
}

export async function GET(request: Request, context: RouteContext) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const article = await getArticleByIdAdmin(id);
  if (!article) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  return NextResponse.json({ article });
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const body = await request.json();
  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Servidor no configurado. Hace falta Firebase Admin para guardar artículos." },
      { status: 503 }
    );
  }

  const docRef = db.collection(ARTICLES_COLLECTION).doc(id);
  const doc = await docRef.get();
  if (!doc.exists) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const current = mapFirestoreArticle(id, doc.data()!);
  const toggleOnly = publishedToggleSchema.safeParse(body);
  if (toggleOnly.success && Object.keys(body).length === 1) {
    await docRef.set(
      { published: toggleOnly.data.published, updatedAt: new Date() },
      { merge: true }
    );
    revalidateArticle(current.slug);
    return NextResponse.json({
      article: mapFirestoreArticle(id, (await docRef.get()).data()!),
    });
  }

  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 }
    );
  }

  const slugConflict = await db
    .collection(ARTICLES_COLLECTION)
    .where("slug", "==", parsed.data.slug)
    .get();
  if (slugConflict.docs.some((d) => d.id !== id)) {
    return NextResponse.json({ error: "Ya existe otro artículo con ese slug" }, { status: 409 });
  }

  await docRef.set(
    {
      ...articleToFirestore(parsed.data),
      updatedAt: new Date(),
    },
    { merge: true }
  );

  revalidateArticle(parsed.data.slug);
  if (current.slug !== parsed.data.slug) {
    revalidatePath(`/blog/${current.slug}`);
  }

  return NextResponse.json({
    article: mapFirestoreArticle(id, (await docRef.get()).data()!),
  });
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { id } = await context.params;
  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Servidor no configurado. Hace falta Firebase Admin para guardar artículos." },
      { status: 503 }
    );
  }

  const permanent = new URL(request.url).searchParams.get("permanent") === "true";
  const docRef = db.collection(ARTICLES_COLLECTION).doc(id);
  const doc = await docRef.get();
  if (!doc.exists) {
    return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  }

  const current = mapFirestoreArticle(id, doc.data()!);

  if (permanent) {
    await docRef.delete();
    revalidateArticle(current.slug);
    return NextResponse.json({ ok: true, deleted: true });
  }

  await docRef.set({ published: false, updatedAt: new Date() }, { merge: true });
  revalidateArticle(current.slug);
  return NextResponse.json({ ok: true, unpublished: true });
}
