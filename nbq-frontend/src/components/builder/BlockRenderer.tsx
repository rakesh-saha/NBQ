import React from 'react';
import { ContentBlock } from '@/types/nbq.types';

export function BlockRenderer({ blocks }: { blocks: ContentBlock[] }) {
  const sorted = [...blocks].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      {sorted.map((block) => {
        const img = block.images?.[0];
        switch (block.type) {
          case 'FULL_IMAGE':
            return img ? (
              <figure key={block.id} className="rounded-2xl overflow-hidden border border-slate-200">
                <img src={img} alt={block.heading || 'Listing photo'} className="w-full max-h-[440px] object-cover" />
              </figure>
            ) : null;
          case 'LEFT_IMAGE_RIGHT_TEXT':
            return (
              <div key={block.id} className="grid md:grid-cols-2 gap-6 items-center">
                {img && <img src={img} alt={block.heading || ''} className="rounded-xl w-full h-60 object-cover" />}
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
                {img && <img src={img} alt={block.heading || ''} className="rounded-xl w-full h-60 object-cover order-1 md:order-2" />}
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