import type { Metadata } from 'next';
import { Listing } from '@/types/nbq.types';

export function buildListingMetadata(listing: Listing): Metadata {
  return {
    title: `${listing.title} (${listing.location.district})`,
    description: listing.summary,
    keywords: listing.seoTags,
    openGraph: {
      title: listing.title,
      description: listing.summary,
      images: [listing.coverImage],
    },
  };
}