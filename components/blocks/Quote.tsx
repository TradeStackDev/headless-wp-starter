import type { BlockAttributes } from '@/types/wordpress';

export default function Quote({ content, citation }: BlockAttributes) {
  if (!content) return null;
  return (
    <blockquote className="my-6 border-l-4 border-brand-500 bg-brand-50 px-5 py-4 italic text-slate-700">
      <div className="[&_p]:my-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: content }} />
      {citation ? (
        <footer className="mt-2 text-sm font-medium not-italic text-slate-600">— {citation}</footer>
      ) : null}
    </blockquote>
  );
}
