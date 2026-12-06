import { Listing, PaginatedResponse } from '@/types/nbq.types';

export interface ListingQueryParams {
  module?: string;
  subCategory?: string;
  search?: string;
  filters?: Record<string, string | boolean>;
  sortBy?: string;
  page?: number;
  pageSize?: number;
  includeUnapproved?: boolean;
}

export function queryListings(
  dataset: Listing[],
  params: ListingQueryParams
): PaginatedResponse<Listing> {
  const {
    module,
    subCategory,
    search = '',
    filters = {},
    sortBy = 'featured',
    page = 1,
    pageSize = 6,
    includeUnapproved = false,
  } = params;

  const q = search.trim().toLowerCase();

  const filtered = dataset.filter((item) => {
    if (!includeUnapproved && item.status !== 'APPROVED') return false;
    if (module && item.module !== module) return false;
    if (subCategory && subCategory !== 'ALL' && item.subCategory !== subCategory) return false;

    if (q) {
      const inTitle = item.title.toLowerCase().includes(q);
      const inDistrict = item.location.district.toLowerCase().includes(q);
      const inLocality = item.location.locality.toLowerCase().includes(q);
      const inSummary = item.summary.toLowerCase().includes(q);
      const inTags = item.seoTags.some((tag) => tag.toLowerCase().includes(q));
      if (!inTitle && !inDistrict && !inLocality && !inSummary && !inTags) return false;
    }

    for (const [key, val] of Object.entries(filters)) {
      if (val === '' || val === undefined || val === 'ALL') continue;
      if (key === 'district' && item.location.district !== val) return false;
      else if (key === 'safetyLevel' && item.safetyLevel !== val) return false;
      else if (item.attributes[key] !== undefined && item.attributes[key] !== val) return false;
    }

    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    }
    if (sortBy === 'title_asc') {
      return a.title.localeCompare(b.title);
    }
    if (sortBy === 'price_asc') {
      return Number(a.attributes.numericPrice || 0) - Number(b.attributes.numericPrice || 0);
    }
    if (sortBy === 'price_desc') {
      return Number(b.attributes.numericPrice || 0) - Number(a.attributes.numericPrice || 0);
    }
    return Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
  });

  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    items: sorted.slice(startIndex, startIndex + pageSize),
    totalItems,
    totalPages,
    currentPage,
    pageSize,
  };
}