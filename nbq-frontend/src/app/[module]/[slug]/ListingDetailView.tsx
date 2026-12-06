'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Phone, ExternalLink, ArrowLeft } from 'lucide-react';
import { listingService } from '@/services/listingService';
import { Listing } from '@/types/nbq.types';
import { BlockRenderer } from '@/components/builder/BlockRenderer';

export default function ListingDetailView({
  module,
  slug,
}: {
  module: string;
  slug: string;
}) {
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    listingService.getListingBySlug(slug).then((item) => {
      if (active) setListing(item);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (listing === undefined) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-slate-500">
        Loading listing...
      </div>
    );
  }
  if (!listing) return notFound();

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href={`/${module}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to {module}
      </Link>

      <div className="space-y-2">
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800">
          {listing.subCategory}
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">{listing.title}</h1>
        <p className="text-slate-600 text-sm sm:text-base">{listing.summary}</p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> {listing.location.locality},{' '}
            {listing.location.district}
          </span>
          <span>Updated: {listing.updatedAt}</span>
        </div>
      </div>

      <img
        src={listing.coverImage}
        alt={listing.title}
        className="w-full max-h-[460px] object-cover rounded-2xl border border-slate-200"
      />

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <BlockRenderer blocks={listing.blocks} />
        </div>

        <aside className="space-y-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/60 h-fit">
          <h2 className="font-bold text-slate-900 text-sm">Contact & Location</h2>
          <p className="text-xs text-slate-700">
            <strong>Contact:</strong> {listing.contact.name}
          </p>
          <p className="text-xs text-slate-700 inline-flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" /> {listing.contact.phone}
          </p>
          <div>
            <a
              href={listing.location.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 underline"
            >
              Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          {listing.safetyNotes && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Advisory:</strong> {listing.safetyNotes}
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}