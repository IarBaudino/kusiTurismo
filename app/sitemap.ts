import type { MetadataRoute } from "next";
import { getAppUrl } from "@/config/brand";
import { getActiveServices } from "@/features/excursions/lib/get-services";
import { getActivePackages } from "@/features/packages/lib/get-packages";
import { getPublishedArticles } from "@/features/blog/lib/get-articles";

const appUrl = getAppUrl();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, packages, articles] = await Promise.all([
    getActiveServices().catch(() => []),
    getActivePackages().catch(() => []),
    getPublishedArticles().catch(() => []),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: appUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${appUrl}/excursiones`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${appUrl}/paquetes`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${appUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const excursionRoutes: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${appUrl}/excursiones/${service.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const packageRoutes: MetadataRoute.Sitemap = packages.map((pkg) => ({
    url: `${appUrl}/paquetes/${pkg.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const articleRoutes: MetadataRoute.Sitemap = articles.map((article) => ({
    url: `${appUrl}/blog/${article.slug}`,
    lastModified: article.updatedAt ? new Date(article.updatedAt) : now,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  }));

  return [...staticRoutes, ...excursionRoutes, ...packageRoutes, ...articleRoutes];
}
