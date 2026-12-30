import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import NextImage from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlockRenderer from '@/components/blocks';
import Container from '@/components/ui/Container';
import PostContent from '@/components/ui/PostContent';
import {
  cleanExcerpt,
  decodeHtml,
  formatDate,
  getAllPostSlugs,
  getPostBySlug,
} from '@/lib/wordpress';
import type { PostPageProps } from '@/types/wordpress';

export const revalidate = 3600;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  try {
    const posts = await getAllPostSlugs();
    return posts.filter((post) => Boolean(post.slug)).map((post) => ({ slug: post.slug }));
  } catch {
    // WordPress may be unreachable during a fresh build — posts render on demand.
    return [];
  }
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const post = await getPostBySlug(params.slug).catch(() => null);
  if (!post) return { title: 'Post not found' };

  const title = decodeHtml(post.title);
  const description = cleanExcerpt(post.excerpt, 160) || cleanExcerpt(post.content, 160);
  const image = post.featuredImage?.node;

  return {
    title,
    description: description || undefined,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title,
      description: description || undefined,
      type: 'article',
      url: `/blog/${post.slug}`,
      publishedTime: post.date,
      modifiedTime: post.modified,
      images: image?.sourceUrl ? [{ url: image.sourceUrl, alt: image.altText || title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: description || undefined,
      images: image?.sourceUrl ? [image.sourceUrl] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PostPageProps) {
  const preview = draftMode().isEnabled;
  const post = await getPostBySlug(params.slug, preview);

  if (!post) notFound();

  const title = decodeHtml(post.title);
  const image = post.featuredImage?.node;
  const author = post.author?.node;
  const categories = post.categories?.nodes ?? [];
  const tags = post.tags?.nodes ?? [];

  return (
    <article className="py-10 sm:py-14">
      <Container size="narrow">
        {preview ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>Preview mode is enabled — showing draft content.</span>
            <a
              href={`/api/exit-preview?redirect=/blog/${params.slug}`}
              className="font-semibold underline underline-offset-2"
            >
              Exit preview
            </a>
          </div>
        ) : null}

        <header>
          <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-500">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/blog?category=${category.slug}`}
                className="rounded-full bg-brand-50 px-3 py-1 text-brand-700 hover:bg-brand-100"
              >
                {category.name}
              </Link>
            ))}
            {post.date ? (
              <>
                {categories.length > 0 ? <span aria-hidden>·</span> : null}
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </>
            ) : null}
            {post.modified && post.modified !== post.date ? (
              <span className="text-slate-400">Updated {formatDate(post.modified)}</span>
            ) : null}
          </div>

          <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {title}
          </h1>

          {author ? (
            <div className="mt-6 flex items-center gap-3">
              {author.avatar?.url ? (
                <NextImage
                  src={author.avatar.url}
                  alt={author.name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {author.name.slice(0, 1)}
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-slate-900">{author.name}</p>
                <p className="text-xs text-slate-500">Author</p>
              </div>
            </div>
          ) : null}
        </header>

        {image?.sourceUrl ? (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
            <NextImage
              src={image.sourceUrl}
              alt={image.altText || title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          </div>
        ) : null}

        <div className="mt-10">
          {post.blocks?.length ? (
            <BlockRenderer blocks={post.blocks} />
          ) : (
            <PostContent html={post.content} />
          )}
        </div>

        {tags.length > 0 ? (
          <footer className="mt-12 border-t border-slate-200 pt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-slate-700">Tags:</span>
              {tags.map((tag) => (
                <span
                  key={tag.slug}
                  className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag.name}
                </span>
              ))}
            </div>
          </footer>
        ) : null}

        <div className="mt-10">
          <Link href="/blog" className="text-sm font-semibold text-brand-700 hover:text-brand-900">
            ← Back to all posts
          </Link>
        </div>
      </Container>
    </article>
  );
}
