'use client';

import React, { useState } from 'react';
import { BlockType, ContentBlock } from '@/types/nbq.types';
import { ArrowUp, ArrowDown, Trash2, Plus, Tag } from 'lucide-react';

const BLOCK_OPTIONS: { type: BlockType; label: string }[] = [
  { type: 'HEADING_TEXT', label: 'Heading & Paragraph' },
  { type: 'FULL_IMAGE', label: 'Full-Width Photo' },
  { type: 'LEFT_IMAGE_RIGHT_TEXT', label: 'Left Image / Right Text' },
  { type: 'RIGHT_IMAGE_LEFT_TEXT', label: 'Right Image / Left Text' },
  { type: 'GALLERY', label: 'Photo Gallery Grid' },
  { type: 'CONTACT_LOCATION', label: 'Contact & Maps Card' },
];

interface PageBuilderProps {
  blocks: ContentBlock[];
  onChangeBlocks: (blocks: ContentBlock[]) => void;
  seoTags: string[];
  onChangeTags: (tags: string[]) => void;
}

export function PageBuilder({
  blocks,
  onChangeBlocks,
  seoTags,
  onChangeTags,
}: PageBuilderProps) {
  const [tagInput, setTagInput] = useState('');
  const [tagError, setTagError] = useState('');

  const addBlock = (type: BlockType) => {
    const newBlock: ContentBlock = {
      id: `blk-${Date.now()}`,
      order: blocks.length + 1,
      type,
      heading: 'Section Heading',
      body: 'Write detailed information highlighting key features, surroundings, or pricing...',
      images: [
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
      ],
    };
    onChangeBlocks([...blocks, newBlock]);
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChangeBlocks(copy.map((b, idx) => ({ ...b, order: idx + 1 })));
  };

  const updateBlock = (id: string, patch: Partial<ContentBlock>) => {
    onChangeBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    onChangeBlocks(
      blocks.filter((b) => b.id !== id).map((b, idx) => ({ ...b, order: idx + 1 }))
    );
  };

  const handleAddTag = () => {
    const clean = tagInput.trim();
    if (!clean) return;
    if (clean.length > 50) {
      setTagError('Each SEO tag must be 50 characters or fewer.');
      return;
    }
    if (seoTags.length >= 30) {
      setTagError('Maximum limit of 30 SEO tags reached.');
      return;
    }
    if (seoTags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTagError('Duplicate tag.');
      return;
    }
    setTagError('');
    onChangeTags([...seoTags, clean]);
    setTagInput('');
  };

  return (
    <div className="space-y-8">
      {/* Block Toolbar */}
      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
          Add Content Section Block
        </p>
        <div className="flex flex-wrap gap-2">
          {BLOCK_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt.type}
              onClick={() => addBlock(opt.type)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:border-emerald-600 rounded-lg text-xs font-medium text-slate-800 transition"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-700" /> {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editable Block Stack */}
      <div className="space-y-4">
        {blocks.map((block, index) => (
          <div
            key={block.id}
            className="p-5 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md">
                #{index + 1} • {block.type.replace(/_/g, ' ')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => moveBlock(index, -1)}
                  disabled={index === 0}
                  className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"
                  title="Move Up"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBlock(index, 1)}
                  disabled={index === blocks.length - 1}
                  className="p-1.5 rounded hover:bg-slate-100 disabled:opacity-30"
                  title="Move Down"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeBlock(block.id)}
                  className="p-1.5 rounded text-rose-600 hover:bg-rose-50"
                  title="Remove Section"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {block.type !== 'FULL_IMAGE' && block.type !== 'GALLERY' && (
              <input
                type="text"
                value={block.heading || ''}
                onChange={(e) => updateBlock(block.id, { heading: e.target.value })}
                placeholder="Section Heading"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-semibold"
              />
            )}

            {block.type !== 'FULL_IMAGE' && block.type !== 'GALLERY' && (
              <textarea
                rows={3}
                value={block.body || ''}
                onChange={(e) => updateBlock(block.id, { body: e.target.value })}
                placeholder="Section Content..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            )}

            {block.type !== 'HEADING_TEXT' && block.type !== 'CONTACT_LOCATION' && (
              <input
                type="url"
                value={block.images?.[0] || ''}
                onChange={(e) => updateBlock(block.id, { images: [e.target.value] })}
                placeholder="Image URL (e.g., https://...)"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-600"
              />
            )}
          </div>
        ))}
      </div>

      {/* SEO Tag Manager (Max 30 tags, <= 50 chars) */}
      <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-emerald-700" /> SEO Discovery Tags
          </label>
          <span className="text-xs font-medium text-slate-500">{seoTags.length} / 30 tags</span>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            maxLength={50}
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            placeholder="e.g., Darjeeling homestay near Mall Road (max 50 chars)"
            className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
          >
            Add Tag
          </button>
        </div>
        {tagError && <p className="text-xs text-rose-600 font-medium">{tagError}</p>}

        <div className="flex flex-wrap gap-2 pt-1">
          {seoTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-xs text-slate-700"
            >
              #{tag}
              <button
                type="button"
                onClick={() => onChangeTags(seoTags.filter((t) => t !== tag))}
                className="text-slate-400 hover:text-rose-600 font-bold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}