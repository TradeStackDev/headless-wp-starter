import Link from 'next/link';
import type { BlockAttributes } from '@/types/wordpress';

/**
 * Renderer for a custom ACF block registered as `acf/cta`.
 */
export default function AcfCta(attributes: BlockAttributes) {
  const data = (attributes.data ?? {}) as BlockAttributes;
  const heading = (attributes.heading ?? data.heading ?? '') as string;
  const subheading = (attributes.subheading ?? data.subheading ?? '') as string;
  const ctaText = (attributes.ctaText ?? data.ctaText ?? '') as string;
  const ctaUrl = (attributes.ctaUrl ?? data.ctaUrl ?? '') as string;
  const variant = (attributes.variant ?? data.variant ?? 'light') as string;
  const dark = variant === 'dark';

  return (
    <aside
      className={`my-10 rounded-2xl border p-8 ${
        dark ? 'border-slate-800 bg-slate-900 text-white' : 'border-brand-100 bg-brand-50 text-slate-900'
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          {heading ? <h3 className="text-2xl font-bold tracking-tight">{heading}</h3> : null}
          {subheading ? (
            <p className={`mt-2 leading-7 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{subheading}</p>
          ) : null}
        </div>
        {ctaText && ctaUrl ? (
          <Link
            href={ctaUrl}
            className={`inline-flex shrink-0 items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition ${
              dark ? 'bg-white text-slate-900 hover:bg-slate-200' : 'bg-brand-600 text-white hover:bg-brand-700'
            }`}
          >
            {ctaText}
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
