import { ENV } from '@/config/env';
import { apiRequest } from '@/services/apiClient';
import { Listing, ListingStatus, PaginatedResponse } from '@/types/nbq.types';
import { ListingQueryParams } from '@/utils/queryEngine';

export const listingService = {
  async getListings(params: ListingQueryParams): Promise<PaginatedResponse<Listing>> {
    const searchParams = new URLSearchParams();
    if (params.module) searchParams.set('module', params.module);
    if (params.subCategory && params.subCategory !== 'ALL') {
      searchParams.set('subCategory', params.subCategory);
    }
    if (params.search) searchParams.set('search', params.search);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
    if (params.includeUnapproved) {
      searchParams.set('includeUnapproved', String(params.includeUnapproved));
    }
    Object.entries(params.filters ?? {}).forEach(([key, value]) => {
      if (value !== '' && value !== 'ALL' && value !== undefined) {
        searchParams.set(`filter_${key}`, String(value));
      }
    });

    const qs = searchParams.toString();
    return apiRequest<PaginatedResponse<Listing>>(
      `${ENV.API_BASE_PATH}/listings${qs ? `?${qs}` : ''}`
    );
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

    return apiRequest<Listing>(`${ENV.API_BASE_PATH}/listings`, {
      method: 'POST',
      body: formData,
    });
  },

  async updateListingStatus(
    id: string,
    status: ListingStatus,
    adminRemarks?: string
  ): Promise<Listing> {
    return apiRequest<Listing>(`${ENV.API_BASE_PATH}/admin/listings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminRemarks }),
    });
  },
};
