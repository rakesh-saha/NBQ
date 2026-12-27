import React from 'react';
import { ContentBlock } from '@/types/nbq.types';

export function BlockRenderer({ blocks }: { blocks: ContentBlock[] }) {
  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      {sorted.map((block) => {
        const images = block.images ?? [];
        switch (block.type) {
          case 'FULL_IMAGE':
            return images.length ? (
              <div
                key={block.id}
                className={images.length > 1 ? 'grid grid-cols-1 gap-3 md:grid-cols-2' : ''}
              >
                {images.map((image, index) => (
                  <figure
                    key={`${block.id}-${index}`}
                    className="overflow-hidden rounded-2xl border border-slate-200"
                  >
                    <img
                      src={image}
                      alt={`${block.heading || 'Listing photo'} ${index + 1}`}
                      className="max-h-[440px] w-full object-cover"
                    />
                  </figure>
                ))}
              </div>
            ) : null;
          case 'GALLERY':
            return (
              <div key={block.id} className="grid grid-cols-2 gap-3 md:grid-cols-3">
                {images.map((image, index) => (
                  <img
                    key={`${block.id}-${index}`}
                    src={image}
                    alt={`${block.heading || 'Listing gallery'} image ${index + 1}`}
                    className="h-48 w-full rounded-xl object-cover"
                  />
                ))}
              </div>
            );
          case 'LEFT_IMAGE_RIGHT_TEXT':
            return (
              <div key={block.id} className="grid md:grid-cols-2 gap-6 items-center">
                {images.length > 0 && (
                  <div className={images.length > 1 ? 'grid grid-cols-2 gap-2' : ''}>
                    {images.map((image, index) => (
                      <img
                        key={`${block.id}-${index}`}
                        src={image}
                        alt={`${block.heading || 'Listing photo'} ${index + 1}`}
                        className={`w-full rounded-xl object-cover ${
                          images.length > 1 ? 'h-32 md:h-40' : 'h-60'
                        }`}
                      />
                    ))}
                  </div>
                )}
                <div className="space-y-2">
                  {block.heading && <h3 className="text-lg font-bold text-slate-900">{block.heading}</h3>}
                  {block.body && <p className="text-sm text-slate-700 leading-relaxed">{block.body}</p>}
                </div>
              </div>
            );
          case 'RIGHT_IMAGE_LEFT_TEXT':
            return (
              <div key={block.id} className="grid md:grid-cols-2 gap-6 items-center">
                <div className="space-y-2 order-2 md:order-1">
                  {block.heading && <h3 className="text-lg font-bold text-slate-900">{block.heading}</h3>}
                  {block.body && <p className="text-sm text-slate-700 leading-relaxed">{block.body}</p>}
                </div>
                {images.length > 0 && (
                  <div
                    className={`order-1 md:order-2 ${
                      images.length > 1 ? 'grid grid-cols-2 gap-2' : ''
                    }`}
                  >
                    {images.map((image, index) => (
                      <img
                        key={`${block.id}-${index}`}
                        src={image}
                        alt={`${block.heading || 'Listing photo'} ${index + 1}`}
                        className={`w-full rounded-xl object-cover ${
                          images.length > 1 ? 'h-32 md:h-40' : 'h-60'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          default:
            return (
              <div key={block.id} className="space-y-2">
                {block.heading && <h3 className="text-lg font-bold text-slate-900">{block.heading}</h3>}
                {block.body && <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{block.body}</p>}
              </div>
            );
        }
      })}
    </div>
  );
}