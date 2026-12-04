import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth/require-admin-api";
import { getAdminFirestore } from "@/lib/firebase/admin";
import { articleSchema } from "@/schemas/article";
import {
  articleToFirestore,
  ARTICLES_COLLECTION,
} from "@/features/blog/lib/firestore-mapper";
import { getAllArticlesAdmin } from "@/features/blog/lib/get-articles";

export async function GET(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const articles = await getAllArticlesAdmin();
  return NextResponse.json({ articles });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi(request);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = articleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 }
    );
  }

  const db = getAdminFirestore();
  if (!db) {
    return NextResponse.json(
      { error: "Servidor no configurado. Hace falta Firebase Admin para guardar artículos." },
      { status: 503 }
    );
  }

  const existing = await db
    .collection(ARTICLES_COLLECTION)
    .where("slug", "==", parsed.data.slug)
    .limit(1)
    .get();

  if (!existing.empty) {
    return NextResponse.json({ error: "Ya existe un artículo con ese slug" }, { status: 409 });
  }

  const now = new Date();
  const ref = await db.collection(ARTICLES_COLLECTION).add({
    ...articleToFirestore(parsed.data),
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/blog");
  if (parsed.data.published) {
    revalidatePath(`/blog/${parsed.data.slug}`);
  }

  return NextResponse.json({ id: ref.id }, { status: 201 });
}
