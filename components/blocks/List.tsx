import type { BlockAttributes } from '@/types/wordpress';

export default function List({ ordered, values }: BlockAttributes) {
  const items = (values ?? []).filter(Boolean);
  if (items.length === 0) return null;
  const Tag = ordered ? 'ol' : 'ul';
  const listClass = ordered ? 'my-4 list-decimal space-y-2 pl-6 text-slate-700' : 'my-4 list-disc space-y-2 pl-6 text-slate-700';

  return (
    <Tag className={listClass}>
      {items.map((item, index) => (
        <li
          key={index}
          className="leading-7 [&_a]:font-medium [&_a]:text-brand-600 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: item }}
        />
      ))}
    </Tag>
  );
}
