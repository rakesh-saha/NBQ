import { ENV } from '@/config/env';
import { INITIAL_LISTINGS } from '@/mock/listings.mock';
import { apiRequest } from '@/services/apiClient';
import { Listing, ListingStatus, PaginatedResponse } from '@/types/nbq.types';
import { ListingQueryParams, queryListings } from '@/utils/queryEngine';

let mockStore: Listing[] = [...INITIAL_LISTINGS];

export const listingService = {
  async getListings(params: ListingQueryParams): Promise<PaginatedResponse<Listing>> {
    if (!ENV.USE_MOCK_API) {
      const searchParams = new URLSearchParams();
      if (params.module) searchParams.set('module', params.module);
      if (params.subCategory) searchParams.set('subCategory', params.subCategory);
      if (params.search) searchParams.set('search', params.search);
      if (params.sortBy) searchParams.set('sortBy', params.sortBy);
      if (params.page) searchParams.set('page', String(params.page));
      if (params.pageSize) searchParams.set('pageSize', String(params.pageSize));
      if (params.includeUnapproved) {
        searchParams.set('includeUnapproved', String(params.includeUnapproved));
      }
      const qs = searchParams.toString();
      return apiRequest<PaginatedResponse<Listing>>(
        `/api/v1/listings${qs ? `?${qs}` : ''}`
      );
    }

    await new Promise((resolve) => setTimeout(resolve, 120));
    return queryListings(mockStore, params);
  },

  async getListingBySlug(slug: string): Promise<Listing | null> {
    if (!ENV.USE_MOCK_API) {
      return apiRequest<Listing | null>(`/api/v1/listings/${encodeURIComponent(slug)}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 80));
    return mockStore.find((item) => item.slug === slug) ?? null;
  },

  async submitListing(
    payload: Omit<Listing, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Listing> {
    if (!ENV.USE_MOCK_API) {
      return apiRequest<Listing>('/api/v1/listings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    const today = new Date().toISOString().split('T')[0];
    const created: Listing = {
      ...payload,
      id: `lst-${Date.now()}`,
      createdAt: today,
      updatedAt: today,
    };
    mockStore = [created, ...mockStore];
    return created;
  },

  async updateListingStatus(
    id: string,
    status: ListingStatus,
    adminRemarks?: string
  ): Promise<Listing | undefined> {
    if (!ENV.USE_MOCK_API) {
      return apiRequest<Listing>(`/api/v1/admin/listings/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminRemarks }),
      });
    }

    const today = new Date().toISOString().split('T')[0];
    mockStore = mockStore.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            adminRemarks: adminRemarks ?? item.adminRemarks,
            updatedAt: today,
          }
        : item
    );
    return mockStore.find((item) => item.id === id);
  },
};