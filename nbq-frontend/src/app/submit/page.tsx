'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LISTING_TEMPLATES } from '@/mock/templates.mock';
import { listingService } from '@/services/listingService';
import { ContentBlock, Listing, ModuleKey } from '@/types/nbq.types';
import { PageBuilder } from '@/components/builder/PageBuilder';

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
  const [seoTags, setSeoTags] = useState<string[]>(LISTING_TEMPLATES[0].defaultTags);
  const [submitting, setSubmitting] = useState(false);

  const applyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = LISTING_TEMPLATES.find((t) => t.id === tplId);
    if (!tpl) return;
    setModule(tpl.module);
    setSubCategory(tpl.subCategory);
    setTitle(tpl.defaultTitle);
    setSummary(tpl.defaultSummary);
    setBlocks(tpl.defaultBlocks);
    setSeoTags(tpl.defaultTags);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const cleanTitle = title.trim() || 'Untitled NBQ Listing';
    const slug = `${cleanTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    await listingService.submitListing({
      slug,
      module,
      subCategory,
      title: cleanTitle,
      summary: summary.trim() || 'Submitted via NBQ listing builder.',
      location: {
        district,
        locality: locality.trim() || district,
        googleMapsUrl,
      },
      coverImage:
        blocks.find((b) => b.images?.[0])?.images?.[0] ||
        'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
      gallery: [],
      seoTags,
      attributes: {},
      blocks,
      contact: {
        name: contactName.trim() || 'Listing Owner',
        phone: contactPhone.trim() || '+91-98000-00000',
      },
      status: 'PENDING',
      submittedBy: 'demo_user',
    });

    setSubmitting(false);
    router.push('/dashboard/user');
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Add Listing</h1>
        <p className="text-sm text-slate-600 mt-1">
          Start from one of 10 templates or build sections manually. Submissions enter the approval queue before going public.
        </p>
      </div>

      {/* 10 Starter Templates */}
      <section className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
          Choose a Starter Template (Editable)
        </label>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {LISTING_TEMPLATES.map((tpl) => (
            <button
              type="button"
              key={tpl.id}
              onClick={() => applyTemplate(tpl.id)}
              className={`p-3 rounded-xl border text-left transition ${
                selectedTemplateId === tpl.id
                  ? 'border-emerald-700 bg-emerald-50/70'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-xs font-bold text-slate-900 line-clamp-1">{tpl.name}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{tpl.description}</p>
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Module</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Sub-Category</label>
            <input
              type="text"
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Title</label>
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
          <label className="block text-xs font-semibold text-slate-700 mb-1">Summary</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Locality</label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="e.g., Mall Road, Sevoke"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Google Maps URL</label>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Name</label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Phone</label>
            <input
              type="text"
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <PageBuilder
          blocks={blocks}
          onChangeBlocks={setBlocks}
          seoTags={seoTags}
          onChangeTags={setSeoTags}
        />

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold disabled:opacity-50"
        >
          {submitting ? 'Submitting...' : 'Submit for Approval'}
        </button>
      </form>
    </main>
  );
}