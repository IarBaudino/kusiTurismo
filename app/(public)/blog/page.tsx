import type { Metadata } from "next";
import { brand, getAppUrl } from "@/config/brand";
import { getPublishedArticles } from "@/features/blog/lib/get-articles";
import { ArticleCard } from "@/features/blog/components/article-card";

export const revalidate = 60;

const appUrl = getAppUrl();

export const metadata: Metadata = {
  title: "Blog",
  description: `Historias y contenidos de ${brand.agencyName} sobre turismo comunitario.`,
  alternates: { canonical: `${appUrl}/blog` },
  openGraph: {
    title: `Blog | ${brand.agencyName}`,
    description: `Historias y contenidos de ${brand.agencyName} sobre turismo comunitario.`,
    url: `${appUrl}/blog`,
  },
};

export default async function BlogPage() {
  const articles = await getPublishedArticles();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <h1 className="text-3xl text-brand-charcoal">Blog</h1>
        <p className="mt-3 text-brand-muted">
          Relatos y contenidos sobre turismo comunitario.
        </p>
      </header>

      {articles.length === 0 ? (
        <p className="mt-12 rounded-xl border border-dashed border-brand-border bg-white py-16 text-center text-brand-muted">
          Todavía no hay artículos publicados.
        </p>
      ) : (
        <ul className="mt-10 grid list-none gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
