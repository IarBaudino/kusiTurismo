"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { Article } from "@/types/article";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function ArticlesAdminList() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/articles");
      if (!res.ok) throw new Error("Error");
      const data = await res.json();
      setArticles(data.articles ?? []);
    } catch {
      setError("No se pudieron cargar los artículos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function setPublished(id: string, published: boolean) {
    setActionError("");
    const res = await fetch(`/api/admin/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published }),
    });
    const json = await res.json();
    if (!res.ok) {
      setActionError(json.error ?? "No se pudo actualizar");
      return;
    }
    setArticles((prev) => prev.map((item) => (item.id === id ? { ...item, published } : item)));
  }

  async function removePermanent(article: Article) {
    if (
      !confirm(
        `¿Eliminar permanentemente "${article.title}"? Esta acción no se puede deshacer.`
      )
    ) {
      return;
    }
    setActionError("");
    const res = await fetch(`/api/admin/articles/${article.id}?permanent=true`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok) {
      setActionError(json.error ?? "No se pudo eliminar");
      return;
    }
    setArticles((prev) => prev.filter((item) => item.id !== article.id));
  }

  return (
    <div>
      <PageHeader
        title="Blog"
        description="Creá, editá, publicá y despublicá artículos. Guardar requiere Firebase Admin."
        action={
          <Link href="/admin/blog/nuevo">
            <Button>Nuevo artículo</Button>
          </Link>
        }
      />

      {actionError ? (
        <p className="mb-4 text-sm text-red-600" role="alert">
          {actionError}
        </p>
      ) : null}
      {loading ? <p className="text-brand-muted">Cargando…</p> : null}
      {error ? <p className="text-red-600">{error}</p> : null}

      {!loading && !error && articles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand-border bg-white p-10 text-center">
          <p className="text-brand-charcoal">Todavía no hay artículos.</p>
          <Link href="/admin/blog/nuevo" className="mt-4 inline-block">
            <Button>Crear el primero</Button>
          </Link>
        </div>
      ) : null}

      {articles.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-brand-border bg-white">
          <table className="min-w-full text-sm">
            <thead className="border-b border-brand-border bg-brand-sand/50 text-left text-brand-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Artículo</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id} className="border-b border-brand-border/60 last:border-0">
                  <td className="px-4 py-3">
                    <p className="text-brand-charcoal">{article.title}</p>
                    <p className="text-xs text-brand-muted">/{article.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      className={
                        article.published
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-100 text-slate-600"
                      }
                    >
                      {article.published ? "Publicado" : "Borrador"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      <Link
                        href={`/admin/blog/${article.id}/editar`}
                        className="text-brand-secondary hover:underline"
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        className="text-amber-700 hover:underline"
                        onClick={() => void setPublished(article.id, !article.published)}
                      >
                        {article.published ? "Despublicar" : "Publicar"}
                      </button>
                      <button
                        type="button"
                        className="text-red-600 hover:underline"
                        onClick={() => void removePermanent(article)}
                      >
                        Eliminar
                      </button>
                      {article.published ? (
                        <Link
                          href={`/blog/${article.slug}`}
                          className="text-brand-muted hover:underline"
                          target="_blank"
                        >
                          Ver
                        </Link>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
