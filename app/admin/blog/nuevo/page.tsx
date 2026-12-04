import { ArticleForm } from "@/features/admin/components/article-form";
import { PageHeader } from "@/components/dashboard/page-header";

export default function NewArticlePage() {
  return (
    <div>
      <PageHeader
        title="Nuevo artículo"
        description="Completá título, slug, resumen, texto e imagen de portada. No se publica hasta que lo marques."
      />
      <ArticleForm />
    </div>
  );
}
