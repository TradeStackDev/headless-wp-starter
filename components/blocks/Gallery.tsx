import NextImage from 'next/image';
import type { BlockAttributes, GalleryImage } from '@/types/wordpress';
import { isRemoteImage } from './Image';

export default function Gallery({ images }: BlockAttributes) {
  const items = (images ?? []).filter((image: GalleryImage) => Boolean(image?.url));
  if (items.length === 0) return null;

  const columns = items.length === 1 ? 'grid-cols-1' : items.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className={`my-8 grid gap-4 ${columns}`}>
      {items.map((image, index) => {
        const width = Number(image.width) || 800;
        const height = Number(image.height) || 600;
        return (
          <figure key={`${image.url}-${index}`} className="overflow-hidden rounded-xl bg-slate-100">
            {isRemoteImage(image.url) ? (
              <NextImage
                src={image.url}
                alt={image.alt ?? ''}
                width={width}
                height={height}
                className="h-full w-full object-cover"
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.alt ?? ''} width={width} height={height} className="h-full w-full object-cover" />
            )}
            {image.caption ? (
              <figcaption
                className="px-3 py-2 text-xs text-slate-500"
                dangerouslySetInnerHTML={{ __html: image.caption }}
              />
            ) : null}
          </figure>
        );
      })}
    </div>
  );
}
