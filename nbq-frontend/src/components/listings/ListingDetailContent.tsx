import Link from 'next/link';
import { ArrowLeft, ExternalLink, MapPin, Phone } from 'lucide-react';
import { Listing } from '@/types/nbq.types';
import { BlockRenderer } from '@/components/builder/BlockRenderer';
import { ImageCarousel } from '@/components/common/ImageCarousel';

export function ListingDetailContent({
  listing,
  module,
  showBackLink = true,
}: {
  listing: Listing;
  module: string;
  showBackLink?: boolean;
}) {
  const listingImages = [
    ...new Set(
      [
        listing.coverImage,
        ...listing.gallery,
        ...listing.blocks.flatMap((block) => block.images ?? []),
      ].filter(Boolean)
    ),
  ];
  const contactPanel = (
    <section className="w-full space-y-4 p-5 rounded-2xl border border-slate-200 bg-slate-50/60">
      <h2 className="font-bold text-slate-900 text-sm">Contact & Location</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <p className="text-xs text-slate-700">
          <strong>Contact:</strong> {listing.contact.name}
        </p>
        <p className="text-xs text-slate-700 inline-flex items-center gap-1.5">
          <Phone className="w-3.5 h-3.5" /> {listing.contact.phone}
        </p>
        {listing.contact.email && (
          <p className="text-xs text-slate-700">{listing.contact.email}</p>
        )}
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
    </section>
  );

  return (
    <article className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {showBackLink && (
        <Link
          href={`/${module}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to {module}
        </Link>
      )}

      {listingImages.length > 1 && (
        <ImageCarousel
          images={listingImages}
          alt={listing.title}
          className="h-72 md:h-[400px]"
          blurEdges
        />
      )}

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

      <BlockRenderer blocks={listing.blocks} />

      {contactPanel}
    </article>
  );
}
