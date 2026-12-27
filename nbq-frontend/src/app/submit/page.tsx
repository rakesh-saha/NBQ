'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LISTING_TEMPLATES } from '@/mock/templates.mock';
import { listingService } from '@/services/listingService';
import { ContentBlock, Listing, ModuleKey } from '@/types/nbq.types';
import { PageBuilder } from '@/components/builder/PageBuilder';
import { ListingDetailContent } from '@/components/listings/ListingDetailContent';

const MAX_TOTAL_IMAGE_SIZE = 45 * 1024 * 1024;

export default function SubmitListingPage() {
  const router = useRouter();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(LISTING_TEMPLATES[0].id);
  const [module, setModule] = useState<ModuleKey>('tourism');
  const [subCategory, setSubCategory] = useState<string>('Hill Stations');
  const [title, setTitle] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [district, setDistrict] = useState<Listing['location']['district']>('Darjeeling');
  const [locality, setLocality] = useState<string>('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState<string>('https://maps.google.com');
  const [contactName, setContactName] = useState<string>('');
  const [contactPhone, setContactPhone] = useState<string>('');
  const [blocks, setBlocks] = useState<ContentBlock[]>(LISTING_TEMPLATES[0].defaultBlocks);
  const [attributes, setAttributes] = useState<Listing['attributes']>(
    LISTING_TEMPLATES[0].defaultAttributes
  );
  const [blockImageFiles, setBlockImageFiles] = useState<Record<string, File[]>>({});
  const [seoTags, setSeoTags] = useState<string[]>(LISTING_TEMPLATES[0].defaultTags);
  const [isPreview, setIsPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [compressingImages, setCompressingImages] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const applyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = LISTING_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setModule(tpl.module);
    setSubCategory(tpl.subCategory);
    setTitle(tpl.defaultTitle);
    setSummary(tpl.defaultSummary);
    setAttributes(tpl.defaultAttributes);
    setBlocks((current) => {
      const templateBlock = tpl.defaultBlocks[0];
      if (!templateBlock) return current;
      const headingIndex = current.findIndex((block) => block.type === 'HEADING_TEXT');
      if (headingIndex >= 0) {
        return current.map((block, index) =>
          index === headingIndex
            ? { ...block, heading: templateBlock.heading, body: templateBlock.body }
            : block
        );
      }
      return [
        {
          ...templateBlock,
          id: `blk-${crypto.randomUUID()}`,
          order: 1,
        },
        ...current.map((block, index) => ({ ...block, order: index + 2 })),
      ];
    });
    setSeoTags(tpl.defaultTags);
  };

  const handleBlockImageFilesChange = (blockId: string, files: File[]) => {
    setBlockImageFiles((current) => {
      const next = { ...current };
      if (files.length > 0) next[blockId] = files;
      else delete next[blockId];
      return next;
    });
  };

  const submitListing = async () => {
    setSubmitError(null);
    if (compressingImages) {
      setSubmitError('Please wait for image compression to finish.');
      return;
    }
    if (!title.trim() || !summary.trim() || !contactName.trim() || !contactPhone.trim()) {
      setIsPreview(false);
      setSubmitError('Add a title, summary, contact name, and contact phone before submitting.');
      return;
    }

    const totalImageSize = blocks
      .flatMap((block) => blockImageFiles[block.id] ?? [])
      .reduce((total, file) => total + file.size, 0);
    if (totalImageSize > MAX_TOTAL_IMAGE_SIZE) {
      setSubmitError('The total size of all selected images must be 45 MB or less.');
      return;
    }
    const coverImage = blocks.find((block) => block.images?.[0])?.images?.[0];
    if (!coverImage) {
      setIsPreview(false);
      setSubmitError('Add at least one photo in a content block before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanTitle = title.trim();
      const slug = `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

      await listingService.submitListing({
        slug,
        module,
        subCategory,
        title: cleanTitle,
        summary: summary.trim(),
        location: {
          district,
          locality: locality.trim() || district,
          googleMapsUrl,
        },
        coverImage,
        gallery: [],
        seoTags,
        attributes,
        blocks,
        contact: {
          name: contactName.trim(),
          phone: contactPhone.trim(),
        },
        status: 'PENDING',
        submittedBy: contactName.trim(),
      }, blockImageFiles);

      router.push('/dashboard/user');
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : 'Unable to submit the listing. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitListing();
  };

  const previewListing: Listing = {
    id: 'preview',
    slug: 'preview',
    module,
    subCategory,
    title: title.trim() || 'Listing title',
    summary: summary.trim() || 'Listing summary',
    location: {
      district,
      locality: locality.trim() || district,
      googleMapsUrl,
    },
    coverImage: blocks.find((block) => block.images?.[0])?.images?.[0] ?? '',
    gallery: [],
    seoTags,
    attributes,
    blocks,
    contact: {
      name: contactName.trim() || 'Contact name',
      phone: contactPhone.trim() || 'Contact phone',
    },
    status: 'PENDING',
    submittedBy: 'preview',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return (
    <main className={isPreview ? 'min-h-screen bg-white' : 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8'}>
      {!isPreview && (
        <div>
          <h1 className="text-3xl font-bold text-slate-400">Add Listing</h1>
          <p className="text-sm text-slate-300 mt-1">
            Start from a template or build sections manually. Submissions enter the approval queue before going public.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className={isPreview ? '' : 'space-y-8'}>
        <fieldset hidden={isPreview} disabled={isPreview} className="space-y-8">
            <section className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Choose a Starter Template (Editable)
              </label>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {LISTING_TEMPLATES.map((tpl) => (
                  <button
                    type="button"
                    key={tpl.id}
                    disabled={submitting || compressingImages}
                    onClick={() => applyTemplate(tpl.id)}
                    className={`p-3 rounded-xl border text-left transition ${
                      selectedTemplateId === tpl.id
                        ? 'border-emerald-700 bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-600 line-clamp-1">{tpl.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{tpl.description}</p>
                  </button>
                ))}
              </div>
            </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Module</label>
            <select
              value={module}
              onChange={(e) => setModule(e.target.value as ModuleKey)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="tourism">Tourism</option>
              <option value="properties">Properties</option>
              <option value="stays">Stays & Venues</option>
              <option value="local">Local Discovery</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Sub-Category</label>
            <input
              type="text"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Listing title"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Summary</label>
          <textarea
            rows={2}
            required
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short summary shown on cards and search results"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value as Listing['location']['district'])}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            >
              <option value="Darjeeling">Darjeeling</option>
              <option value="Kalimpong">Kalimpong</option>
              <option value="Jalpaiguri">Jalpaiguri</option>
              <option value="Alipurduar">Alipurduar</option>
              <option value="Cooch Behar">Cooch Behar</option>
              <option value="Siliguri">Siliguri</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Locality</label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g., Mall Road, Sevoke"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Google Maps URL</label>
            <input
              type="url"
              value={googleMapsUrl}
              onChange={(e) => setGoogleMapsUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Contact Name *</label>
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">Contact Phone *</label>
            <input
              type="text"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <PageBuilder
          blocks={blocks}
          onChangeBlocks={setBlocks}
          onChangeImageFiles={handleBlockImageFilesChange}
          compressingImages={compressingImages}
          onCompressionChange={setCompressingImages}
          seoTags={seoTags}
          onChangeTags={setSeoTags}
        />
        </fieldset>

      {isPreview && (
        <ListingDetailContent listing={previewListing} module={module} showBackLink={false} />
      )}

        {submitError && (
          <p role="alert" className="text-sm text-red-600">
            Submission failed: {submitError}
          </p>
        )}

        <div
          className={`flex justify-end gap-3 ${
            isPreview ? 'max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-10' : ''
          }`}
        >
          <button
            type="button"
            disabled={submitting || compressingImages}
            onClick={() => {
              setSubmitError(null);
              setIsPreview((current) => !current);
            }}
            className="px-6 py-3 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold disabled:opacity-50"
          >
            {isPreview ? 'Edit Page' : 'Preview'}
          </button>
          <button
            type="submit"
            disabled={submitting || compressingImages}
            className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold disabled:opacity-50"
          >
            {submitting
              ? 'Submitting...'
              : compressingImages
                ? 'Compressing images...'
                : 'Submit for Approval'}
          </button>
        </div>
      </form>
    </main>
  );
}