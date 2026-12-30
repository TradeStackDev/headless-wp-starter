import type { Metadata } from 'next';
import { draftMode } from 'next/headers';
import { notFound } from 'next/navigation';
import BlockRenderer from '@/components/blocks';
import Container from '@/components/ui/Container';
import PostContent from '@/components/ui/PostContent';
import { cleanExcerpt, getAllPageSlugs, getPageByUri } from '@/lib/wordpress';
import type { PageProps } from '@/types/wordpress';

export const revalidate = 3600;

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  try {
    const pages = await getAllPageSlugs();
    return pages
      .map((page) => page.slug)
      .filter((slug): slug is string => Boolean(slug) && slug !== 'home')
      .map((slug) => ({ slug }));
  } catch {
    // WordPress may be unreachable during a fresh build — pages render on demand.
    return [];
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getPageByUri(`/${params.slug}/`).catch(() => null);
  if (!page) return { title: 'Page not found' };

  const description = cleanExcerpt(page.content, 160);
  const image = page.featuredImage?.node;

  return {
    title: page.title,
    description: description || undefined,
    alternates: { canonical: page.uri ?? `/${params.slug}/` },
    openGraph: {
      title: page.title,
      description: description || undefined,
      type: 'website',
      url: page.uri ?? `/${params.slug}/`,
      images: image?.sourceUrl ? [{ url: image.sourceUrl, alt: image.altText || page.title }] : undefined,
    },
  };
}

export default async function DynamicPage({ params }: PageProps) {
  const preview = draftMode().isEnabled;
  const page = await getPageByUri(`/${params.slug}/`, { preview, slug: params.slug });

  if (!page) notFound();

  return (
    <article className="py-12 sm:py-16">
      <Container size="narrow">
        {preview ? (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>Preview mode is enabled — showing draft content.</span>
            <a
              href={`/api/exit-preview?redirect=/${params.slug}`}
              className="font-semibold underline underline-offset-2"
            >
              Exit preview
            </a>
          </div>
        ) : null}

        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand-700">Page</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {page.title}
          </h1>
        </header>

        {page.blocks?.length ? (
          <BlockRenderer blocks={page.blocks} />
        ) : (
          <PostContent html={page.content} />
        )}
      </Container>
    </article>
  );
}
