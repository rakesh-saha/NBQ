'use client';

import React, { useEffect, useState } from 'react';
import { notFound } from 'next/navigation';
import { listingService } from '@/services/listingService';
import { Listing } from '@/types/nbq.types';
import { ListingDetailContent } from '@/components/listings/ListingDetailContent';

export default function ListingDetailView({
  module,
  slug,
}: {
  module: string;
  slug: string;
}) {
  const [listing, setListing] = useState<Listing | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listingService.getListingBySlug(slug)
      .then((item) => {
        if (active) setListing(item);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load listing.');
          setListing(null);
        }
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
  if (error) {
    return (
      <div role="alert" className="max-w-5xl mx-auto px-4 py-12 text-sm text-rose-700">
        Could not load this listing from the server: {error}
      </div>
    );
  }
  if (!listing) return notFound();

  return <ListingDetailContent listing={listing} module={module} />;
}