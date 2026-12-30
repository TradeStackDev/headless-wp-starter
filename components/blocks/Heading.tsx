import type { BlockAttributes } from '@/types/wordpress';

const STYLES: Record<number, string> = {
  1: 'mt-10 mb-4 text-4xl font-bold tracking-tight text-slate-900',
  2: 'mt-10 mb-3 text-3xl font-bold tracking-tight text-slate-900',
  3: 'mt-8 mb-3 text-2xl font-semibold text-slate-900',
  4: 'mt-6 mb-2 text-xl font-semibold text-slate-900',
  5: 'mt-4 mb-2 text-lg font-semibold text-slate-900',
  6: 'mt-4 mb-2 text-base font-semibold uppercase tracking-wide text-slate-700',
};

export default function Heading({ content, level }: BlockAttributes) {
  if (!content) return null;
  const numericLevel = Math.min(6, Math.max(1, Number(level) || 2));
  const Tag = `h${numericLevel}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return (
    <Tag
      className={STYLES[numericLevel]}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
