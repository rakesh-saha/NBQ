import { ENV } from '@/config/env';
import { apiRequest } from '@/services/apiClient';
import { Listing, ListingStatus, PaginatedResponse } from '@/types/nbq.types';
import { ListingQueryParams } from '@/utils/queryEngine';

const LISTING_PAGE_CACHE_LIMIT = 10;
const listingPageCache = new Map<string, Map<number, PaginatedResponse<Listing>>>();
const listingRequests = new Map<string, Promise<PaginatedResponse<Listing>>>();

function createListingSearchParams(params: ListingQueryParams): URLSearchParams {
  const searchParams = new URLSearchParams();
  if (params.module) searchParams.set('module', params.module);
  if (params.subCategory && params.subCategory !== 'ALL') {
    searchParams.set('subCategory', params.subCategory);
  }
  const search = params.search?.trim();
  if (search) searchParams.set('search', search);
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.page) searchParams.set('page', String(params.page));
  if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
  if (params.includeUnapproved) {
    searchParams.set('includeUnapproved', String(params.includeUnapproved));
  }
  Object.entries(params.filters ?? {})
    .sort(([first], [second]) => first.localeCompare(second))
    .forEach(([key, value]) => {
      if (value !== '' && value !== 'ALL' && value !== undefined) {
        searchParams.set(`filter_${key}`, String(value));
      }
    });
  return searchParams;
}

function rememberListingPage(
  queryKey: string,
  page: number,
  response: PaginatedResponse<Listing>
): void {
  let pages = listingPageCache.get(queryKey);
  if (!pages) pages = new Map<number, PaginatedResponse<Listing>>();
  pages.set(page, response);
  for (const cachedPage of pages.keys()) {
    if (Math.abs(cachedPage - page) > 1) pages.delete(cachedPage);
  }
  listingPageCache.delete(queryKey);
  listingPageCache.set(queryKey, pages);

  while (listingPageCache.size > LISTING_PAGE_CACHE_LIMIT) {
    const oldestQuery = listingPageCache.keys().next().value;
    if (oldestQuery === undefined) break;
    listingPageCache.delete(oldestQuery);
  }
}

function clearListingPageCache(): void {
  listingPageCache.clear();
}

export const listingService = {
  async getListings(params: ListingQueryParams): Promise<PaginatedResponse<Listing>> {
    const page = params.page ?? 1;
    const searchParams = createListingSearchParams(params);
    searchParams.delete('page');
    const queryKey = searchParams.toString();
    const cachedPages = listingPageCache.get(queryKey);
    const cachedPage = cachedPages?.get(page);
    if (cachedPage && cachedPages) {
      listingPageCache.delete(queryKey);
      listingPageCache.set(queryKey, cachedPages);
      return cachedPage;
    }

    if (params.page) searchParams.set('page', String(params.page));
    const requestKey = `${queryKey}|page=${page}`;
    const existingRequest = listingRequests.get(requestKey);
    if (existingRequest) return existingRequest;
    const qs = searchParams.toString();
    const request = apiRequest<PaginatedResponse<Listing>>(
      `${ENV.API_BASE_PATH}/listings${qs ? `?${qs}` : ''}`
    )
      .then((response) => {
        rememberListingPage(queryKey, page, response);
        return response;
      })
      .finally(() => listingRequests.delete(requestKey));
    listingRequests.set(requestKey, request);
    return request;
  },

  async getAllListings(
    params: Omit<ListingQueryParams, 'page' | 'pageSize'> = {}
  ): Promise<Listing[]> {
    const pageSize = 100;
    const firstPage = await this.getListings({ ...params, page: 1, pageSize });
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(firstPage.totalPages - 1, 0) }, (_, index) =>
        this.getListings({ ...params, page: index + 2, pageSize })
      )
    );
    return [firstPage, ...remainingPages].flatMap((page) => page.items);
  },

  async getListingBySlug(slug: string): Promise<Listing | null> {
    for (const pages of listingPageCache.values()) {
      for (const page of pages.values()) {
        const cachedListing = page.items.find(
          (listing) => listing.slug === slug && listing.status === 'APPROVED'
        );
        if (cachedListing) return cachedListing;
      }
    }
    return apiRequest<Listing | null>(`${ENV.API_BASE_PATH}/listings/${encodeURIComponent(slug)}`);
  },

  async submitListing(
    payload: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>,
    imageFilesByBlock: Record<string, File[]>
  ): Promise<Listing> {
    const formData = new FormData();
    const uploadedPartsByPreview = new Map<string, string>();
    const blocks = payload.blocks.map((block) => ({
      ...block,
      images: block.images?.map((image, index) => {
        const file = imageFilesByBlock[block.id]?.[index];
        if (!file) return image;

        const partName = `image.${block.id}.${index}`;
        formData.append(partName, file, file.name);
        uploadedPartsByPreview.set(image, partName);
        return `upload:${partName}`;
      }),
    }));
    const coverImagePart = uploadedPartsByPreview.get(payload.coverImage);
    const listing = {
      ...payload,
      coverImage: coverImagePart ? `upload:${coverImagePart}` : payload.coverImage,
      blocks,
    };

    formData.append(
      'listing',
      new Blob([JSON.stringify(listing)], { type: 'application/json' })
    );

    const createdListing = await apiRequest<Listing>(`${ENV.API_BASE_PATH}/listings`, {
      method: 'POST',
      body: formData,
    });
    clearListingPageCache();
    return createdListing;
  },

  async updateListingStatus(
    id: string,
    status: ListingStatus,
    adminRemarks?: string
  ): Promise<Listing> {
    const updatedListing = await apiRequest<Listing>(
      `${ENV.API_BASE_PATH}/admin/listings/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks }),
      }
    );
    clearListingPageCache();
    return updatedListing;
  },
};
