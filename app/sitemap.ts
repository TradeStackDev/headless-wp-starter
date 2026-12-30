import type { MetadataRoute } from 'next';
import { absoluteUrl, getAllPageSlugs, getAllPostSlugs, getSiteUrl } from '@/lib/wordpress';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, pages] = await Promise.all([
    getAllPostSlugs().catch(() => []),
    getAllPageSlugs().catch(() => []),
  ]);

  const entries: MetadataRoute.Sitemap = [
    {
      url: getSiteUrl(),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: absoluteUrl('/blog'),
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ];

  for (const post of posts) {
    entries.push({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: post.modified ? new Date(post.modified) : undefined,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const page of pages) {
    if (!page.slug || page.slug === 'home') continue;
    entries.push({
      url: absoluteUrl(`/${page.slug}`),
      changeFrequency: 'monthly',
      priority: 0.5,
    });
  }

  return entries;
}
