import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
} from "@/features/blog/lib/get-articles";
import { JsonLd } from "@/components/seo/json-ld";
import { brand, getAppUrl } from "@/config/brand";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const appUrl = getAppUrl();

export async function generateStaticParams() {
  try {
    const articles = await getPublishedArticles();
    return articles.map((article) => ({ slug: article.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return { title: "Artículo no encontrado" };
  const url = `${appUrl}/blog/${article.slug}`;
  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: brand.locale,
      url,
      title: article.title,
      description: article.excerpt,
      siteName: brand.agencyName,
      images: article.coverImage
        ? [{ url: article.coverImage, alt: article.title }]
        : undefined,
    },
  };
}

export default async function BlogArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);
  if (!article) notFound();

  const url = `${appUrl}/blog/${article.slug}`;
  const articleLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: brand.agencyName },
    publisher: { "@type": "Organization", name: brand.agencyName },
  };
  if (article.coverImage) articleLd.image = [article.coverImage];
  if (article.createdAt) articleLd.datePublished = article.createdAt;
  if (article.updatedAt ?? article.createdAt) {
    articleLd.dateModified = article.updatedAt ?? article.createdAt;
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <JsonLd data={articleLd} />
      <p className="text-sm text-brand-muted">
        <Link href="/blog" className="hover:text-brand-secondary">
          Blog
        </Link>
      </p>
      <h1 className="mt-4 text-4xl text-brand-charcoal">{article.title}</h1>
      <p className="mt-4 text-lg text-brand-muted">{article.excerpt}</p>
      {article.coverImage ? (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-brand-ice">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width:768px) 100vw, 768px"
            priority
          />
        </div>
      ) : null}
      <div className="mt-10 whitespace-pre-line text-base leading-relaxed text-brand-charcoal">
        {article.body}
      </div>
    </article>
  );
}
