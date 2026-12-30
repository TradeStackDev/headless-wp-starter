import type { Metadata } from 'next';
import NextImage from 'next/image';
import BlockRenderer from '@/components/blocks';
import ButtonLink from '@/components/ui/ButtonLink';
import Container from '@/components/ui/Container';
import PostCard from '@/components/ui/PostCard';
import PostContent from '@/components/ui/PostContent';
import { getFrontPage, getLatestPosts, getSiteName } from '@/lib/wordpress';
import type { Post } from '@/types/wordpress';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: getSiteName(),
  description:
    'News, guides and product updates — delivered as a fast static site powered by headless WordPress and Next.js.',
};

export default async function HomePage() {
  const [frontPage, latestPosts] = await Promise.all([
    getFrontPage().catch(() => null),
    getLatestPosts(3).catch(() => [] as Post[]),
  ]);

  const heroImage = frontPage?.featuredImage?.node;

  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50 to-white">
        <Container className="py-16 sm:py-24">
          {frontPage ? (
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
                {getSiteName()}
              </p>
              <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                {frontPage.title}
              </h1>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
                Headless WordPress + Next.js
              </p>
              <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Fast, flexible publishing with WordPress as your CMS.
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
                Content is authored in WordPress and delivered as statically generated pages with
                incremental static regeneration, custom Gutenberg blocks, and live draft previews.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/blog">Read the blog</ButtonLink>
                <ButtonLink href="/about" variant="secondary">
                  Learn more
                </ButtonLink>
              </div>
            </div>
          )}
        </Container>
      </section>

      {frontPage ? (
        <section className="py-12 sm:py-16">
          <Container size="narrow">
            {heroImage?.sourceUrl ? (
              <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
                <NextImage
                  src={heroImage.sourceUrl}
                  alt={heroImage.altText || frontPage.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 768px"
                />
              </div>
            ) : null}
            {frontPage.blocks?.length ? (
              <BlockRenderer blocks={frontPage.blocks} />
            ) : (
              <PostContent html={frontPage.content} />
            )}
          </Container>
        </section>
      ) : null}

      <section className="py-12 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">
                Latest writing
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                From the blog
              </h2>
            </div>
            <ButtonLink href="/blog" variant="secondary">
              View all posts
            </ButtonLink>
          </div>

          {latestPosts.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post, index) => (
                <PostCard key={post.id} post={post} priority={index === 0} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-slate-600">
              <p className="font-medium text-slate-900">No posts yet.</p>
              <p className="mt-1 text-sm">
                Connect your WordPress site by setting <code>WORDPRESS_API_URL</code> in{' '}
                <code>.env.local</code>, then publish a post to see it here.
              </p>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
