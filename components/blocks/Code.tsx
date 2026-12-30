import type { BlockAttributes } from '@/types/wordpress';

export default function Code({ content }: BlockAttributes) {
  if (!content) return null;
  return (
    <pre className="my-6 overflow-x-auto rounded-xl bg-slate-900 p-4 text-sm leading-6 text-slate-100">
      <code dangerouslySetInnerHTML={{ __html: content }} />
    </pre>
  );
}
