import type { BlockAttributes } from '@/types/wordpress';

export default function Paragraph({ content }: BlockAttributes) {
  if (!content) return null;
  return (
    <p
      className="my-4 leading-7 text-slate-700 [&_a]:font-medium [&_a]:text-brand-600 [&_a]:underline"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
