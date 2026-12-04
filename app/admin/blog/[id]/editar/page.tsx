import { notFound } from "next/navigation";
import { ArticleForm } from "@/features/admin/components/article-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getArticleByIdAdmin } from "@/features/blog/lib/get-articles";

type Props = { params: Promise<{ id: string }> };

export default async function EditArticlePage({ params }: Props) {
  const { id } = await params;
  const article = await getArticleByIdAdmin(id);
  if (!article) notFound();

  return (
    <div>
      <PageHeader title="Editar artículo" description={article.title} />
      <ArticleForm article={article} />
    </div>
  );
}
