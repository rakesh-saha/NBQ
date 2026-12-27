import React from 'react';
import { ContentBlock } from '@/types/nbq.types';
import { ImageCarousel } from '@/components/common/ImageCarousel';

export function BlockRenderer({ blocks }: { blocks: ContentBlock[] }) {
  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      {sorted.map((block) => {
        const images = block.images ?? [];
        switch (block.type) {
          case 'FULL_IMAGE':
            return images.length ? (
              <ImageCarousel
                key={block.id}
                images={images}
                alt={block.heading || 'Listing photo'}
                className="h-72 md:h-[440px]"
              />
            ) : null;
          case 'GALLERY':
            return images.length ? (
              <ImageCarousel
                key={block.id}
                images={images}
                alt={block.heading || 'Listing gallery'}
                className="h-56 md:h-72"
              />
            ) : null;
          case 'LEFT_IMAGE_RIGHT_TEXT':
            return (
              <div
                key={block.id}
                className={images.length > 0 ? 'grid md:grid-cols-2 gap-6 items-center' : 'space-y-2'}
              >
                {images.length > 0 && (
                  <ImageCarousel
                    images={images}
                    alt={block.heading || 'Listing photo'}
                    className="h-60"
                  />
                )}
                <div className="space-y-2">
                  {block.heading && <h3 className="text-lg font-bold text-slate-600">{block.heading}</h3>}
                  {block.body && <p className="text-sm text-slate-500 leading-relaxed">{block.body}</p>}
                </div>
              </div>
            );
          case 'RIGHT_IMAGE_LEFT_TEXT':
            return (
              <div
                key={block.id}
                className={images.length > 0 ? 'grid md:grid-cols-2 gap-6 items-center' : 'space-y-2'}
              >
                <div className={images.length > 0 ? 'order-2 space-y-2 md:order-1' : 'space-y-2'}>
                  {block.heading && <h3 className="text-lg font-bold text-slate-600">{block.heading}</h3>}
                  {block.body && <p className="text-sm text-slate-500 leading-relaxed">{block.body}</p>}
                </div>
                {images.length > 0 && (
                  <div className="order-1 md:order-2">
                    <ImageCarousel
                      images={images}
                      alt={block.heading || 'Listing photo'}
                      className="h-60"
                    />
                  </div>
                )}
              </div>
            );
          default:
            return (
              <div key={block.id} className="space-y-2">
                {block.heading && <h3 className="text-lg font-bold text-slate-600">{block.heading}</h3>}
                {block.body && <p className="text-sm text-slate-500 leading-relaxed whitespace-pre-line">{block.body}</p>}
              </div>
            );
        }
      })}
    </div>
  );
}