"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { articleSchema, type ArticleFormData } from "@/schemas/article";
import type { Article } from "@/types/article";
import { slugify } from "@/lib/utils/slugify";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { SingleImageUpload } from "@/features/admin/components/inline-media-upload";

type Props = {
  article?: Article;
};

function toDefaults(article?: Article): ArticleFormData {
  return {
    title: article?.title ?? "",
    slug: article?.slug ?? "",
    excerpt: article?.excerpt ?? "",
    body: article?.body ?? "",
    coverImage: article?.coverImage ?? "",
    published: article?.published ?? false,
  };
}

export function ArticleForm({ article }: Props) {
  const router = useRouter();
  const [error, setError] = useState("");
  const isEdit = Boolean(article?.id);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema) as Resolver<ArticleFormData>,
    defaultValues: toDefaults(article),
  });

  const title = watch("title");
  const coverImage = watch("coverImage") ?? "";

  useEffect(() => {
    if (!isEdit && title) {
      setValue("slug", slugify(title), { shouldValidate: true });
    }
  }, [title, isEdit, setValue]);

  async function onSubmit(data: ArticleFormData) {
    setError("");
    const url = isEdit ? `/api/admin/articles/${article!.id}` : "/api/admin/articles";
    const res = await fetch(url, {
      method: isEdit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    if (!res.ok) {
      setError(json.error ?? "Error al guardar");
      return;
    }
    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <section className="space-y-5 rounded-xl border border-brand-border bg-white p-6">
        <h2 className="text-lg text-brand-charcoal">Artículo</h2>
        <p className="text-sm text-brand-muted">
          Guardar requiere Firebase Admin. Sin eso, el servidor responde que no está configurado.
        </p>
        <Input
          label="Título"
          placeholder="Título del artículo"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          label="Slug"
          placeholder="titulo-del-articulo"
          error={errors.slug?.message}
          {...register("slug")}
        />
        <Textarea
          label="Resumen"
          rows={3}
          placeholder="Texto corto para el listado y el SEO"
          error={errors.excerpt?.message}
          {...register("excerpt")}
        />
        <Textarea
          label="Cuerpo"
          rows={12}
          placeholder="Texto del artículo"
          error={errors.body?.message}
          {...register("body")}
        />
        <SingleImageUpload
          folder="blog"
          value={coverImage}
          onChange={(url) =>
            setValue("coverImage", url, { shouldValidate: true, shouldDirty: true })
          }
          label="Imagen de portada"
        />
        {errors.coverImage?.message ? (
          <p className="text-sm text-red-600" role="alert">
            {errors.coverImage.message}
          </p>
        ) : null}
        <label className="flex items-center gap-2 text-sm text-brand-charcoal">
          <input type="checkbox" className="rounded" {...register("published")} />
          Publicado (visible en /blog)
        </label>
      </section>

      {error ? (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex gap-3">
        <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
          {isEdit ? "Guardar cambios" : "Crear artículo"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/admin/blog")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
