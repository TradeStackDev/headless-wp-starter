import NextImage from 'next/image';
import type { BlockAttributes } from '@/types/wordpress';

export function isRemoteImage(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export default function Image({ url, alt, width, height, caption }: BlockAttributes) {
  if (!url) return null;
  const imageWidth = Number(width) || 1200;
  const imageHeight = Number(height) || 800;

  return (
    <figure className="my-6">
      <div className="relative overflow-hidden rounded-xl bg-slate-100">
        {isRemoteImage(url) ? (
          <NextImage
            src={url}
            alt={alt ?? ''}
            width={imageWidth}
            height={imageHeight}
            className="h-auto w-full object-cover"
            sizes="(max-width: 768px) 100vw, 768px"
          />
        ) : (
          // Relative WordPress upload URLs (no host) bypass the optimizer.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={alt ?? ''} width={imageWidth} height={imageHeight} className="h-auto w-full object-cover" />
        )}
      </div>
      {caption ? (
        <figcaption
          className="mt-2 text-center text-sm text-slate-500"
          dangerouslySetInnerHTML={{ __html: caption }}
        />
      ) : null}
    </figure>
  );
}
