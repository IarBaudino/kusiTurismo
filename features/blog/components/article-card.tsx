import Link from "next/link";
import Image from "next/image";
import type { Article } from "@/types/article";
import { BrandLogo } from "@/components/brand-logo";

type Props = {
  article: Article;
};

export function ArticleCard({ article }: Props) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/blog/${article.slug}`} className="relative aspect-[16/9] bg-brand-ice">
        {article.coverImage ? (
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width:768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-ice to-brand-sand">
            <BrandLogo href={null} size="lg" className="opacity-70" />
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-xl text-brand-charcoal">
          <Link href={`/blog/${article.slug}`} className="hover:text-brand-secondary">
            {article.title}
          </Link>
        </h2>
        <p className="mt-2 line-clamp-3 flex-1 text-sm text-brand-muted">{article.excerpt}</p>
        <p className="mt-4 text-sm font-medium text-brand-secondary">Leer artículo</p>
      </div>
    </article>
  );
}
