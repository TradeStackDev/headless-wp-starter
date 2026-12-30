import Link from 'next/link';
import type { BlockAttributes } from '@/types/wordpress';

function imageUrl(value: BlockAttributes['backgroundImage']): string | null {
  if (!value) return null;
  if (typeof value === 'string') return value;
  return value.url ?? value.sourceUrl ?? null;
}

/**
 * Renderer for a custom ACF block registered as `acf/hero`.
 * ACF fields may arrive either at the top level or nested under `data`.
 */
export default function AcfHero(attributes: BlockAttributes) {
  const data = (attributes.data ?? {}) as BlockAttributes;
  const heading = (attributes.heading ?? data.heading ?? '') as string;
  const subheading = (attributes.subheading ?? data.subheading ?? '') as string;
  const ctaText = (attributes.ctaText ?? data.ctaText ?? '') as string;
  const ctaUrl = (attributes.ctaUrl ?? data.ctaUrl ?? '') as string;
  const background = imageUrl(attributes.backgroundImage ?? data.backgroundImage);

  return (
    <section
      className="relative my-8 overflow-hidden rounded-2xl bg-slate-900 px-6 py-16 text-white sm:px-12"
      style={
        background
          ? {
              backgroundImage: `linear-gradient(rgba(15,23,42,.72), rgba(15,23,42,.72)), url(${background})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }
          : undefined
      }
    >
      <div className="max-w-2xl">
        {heading ? <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h2> : null}
        {subheading ? <p className="mt-4 text-lg leading-8 text-slate-200">{subheading}</p> : null}
        {ctaText && ctaUrl ? (
          <Link
            href={ctaUrl}
            className="mt-8 inline-flex items-center rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            {ctaText}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
