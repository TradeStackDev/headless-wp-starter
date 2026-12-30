import NextImage from 'next/image';
import Link from 'next/link';
import type { Post } from '@/types/wordpress';
import { cleanExcerpt, decodeHtml, formatDate } from '@/lib/wordpress';

interface PostCardProps {
  post: Post;
  priority?: boolean;
}

export default function PostCard({ post, priority = false }: PostCardProps) {
  const image = post.featuredImage?.node;
  const category = post.categories?.nodes?.[0];
  const excerpt = cleanExcerpt(post.excerpt, 150);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/blog/${post.slug}`} className="block" aria-label={decodeHtml(post.title)}>
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-100">
          {image?.sourceUrl ? (
            <NextImage
              src={image.sourceUrl}
              alt={image.altText || decodeHtml(post.title)}
              fill
              priority={priority}
              className="object-cover transition duration-300 group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-50 to-brand-100 text-sm font-medium text-brand-700">
              {category?.name ?? 'Article'}
            </div>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
          {category ? (
            <Link href={`/blog?category=${category.slug}`} className="text-brand-700 hover:underline">
              {category.name}
            </Link>
          ) : null}
          {category && post.date ? <span aria-hidden>·</span> : null}
          {post.date ? <time dateTime={post.date}>{formatDate(post.date)}</time> : null}
        </div>

        <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900">
          <Link href={`/blog/${post.slug}`} className="hover:text-brand-700">
            {decodeHtml(post.title)}
          </Link>
        </h2>

        {excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{excerpt}</p> : null}

        <div className="mt-auto pt-4">
          <Link
            href={`/blog/${post.slug}`}
            className="text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            Read article <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
