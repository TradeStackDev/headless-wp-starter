import type { Metadata } from 'next';
import Link from 'next/link';
import Container from '@/components/ui/Container';
import PostCard from '@/components/ui/PostCard';
import { getAllPosts } from '@/lib/wordpress';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Articles, tutorials and updates from the team.',
};

interface BlogIndexProps {
  searchParams?: { after?: string | string[] };
}

export default async function BlogIndexPage({ searchParams }: BlogIndexProps) {
  const afterParam = searchParams?.after;
  const after = typeof afterParam === 'string' && afterParam.length > 0 ? afterParam : null;

  const connection = await getAllPosts(12, after).catch(() => ({
    nodes: [],
    pageInfo: { hasNextPage: false, endCursor: null },
  }));

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <header className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">Blog</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Articles &amp; updates
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            Practical guides on headless WordPress, Next.js performance, and building for the modern web.
          </p>
        </header>

        {connection.nodes.length > 0 ? (
          <>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {connection.nodes.map((post, index) => (
                <PostCard key={post.id} post={post} priority={index < 3} />
              ))}
            </div>

            <nav aria-label="Pagination" className="mt-12 flex items-center justify-between">
              {after ? (
                <Link
                  href="/blog"
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700"
                >
                  ← Newer posts
                </Link>
              ) : (
                <span />
              )}
              {connection.pageInfo?.hasNextPage && connection.pageInfo.endCursor ? (
                <Link
                  href={`/blog?after=${encodeURIComponent(connection.pageInfo.endCursor)}`}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-brand-300 hover:text-brand-700"
                >
                  Older posts →
                </Link>
              ) : null}
            </nav>
          </>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
            <p className="text-lg font-semibold text-slate-900">No posts found</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              Publish your first post in WordPress and make sure <code>WORDPRESS_API_URL</code> points at
              your WPGraphQL endpoint.
            </p>
          </div>
        )}
      </Container>
    </div>
  );
}
