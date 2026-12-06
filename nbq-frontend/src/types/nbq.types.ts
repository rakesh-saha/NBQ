export type ModuleKey = 'tourism' | 'properties' | 'stays' | 'local';

export type ListingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED';

export type BlockType =
  | 'HEADING_TEXT'
  | 'FULL_IMAGE'
  | 'LEFT_IMAGE_RIGHT_TEXT'
  | 'RIGHT_IMAGE_LEFT_TEXT'
  | 'GALLERY'
  | 'CONTACT_LOCATION';

export interface ContentBlock {
  id: string;
  order: number;
  type: BlockType;
  heading?: string;
  body?: string;
  images?: string[];
  caption?: string;
}

export interface Listing {
  id: string;
  slug: string;
  module: ModuleKey;
  subCategory: string;
  title: string;
  summary: string;
  location: {
    district: 'Darjeeling' | 'Kalimpong' | 'Jalpaiguri' | 'Alipurduar' | 'Cooch Behar' | 'Siliguri';
    locality: string;
    googleMapsUrl: string;
    coordinates?: { lat: number; lng: number };
  };
  coverImage: string;
  gallery: string[];
  seoTags: string[]; // Max 30 tags, <= 50 chars each
  attributes: Record<string, string | number | boolean>; // Extensible module-specific specs
  blocks: ContentBlock[];
  contact: {
    name: string;
    phone: string;
    email?: string;
    whatsapp?: string;
  };
  status: ListingStatus;
  adminRemarks?: string;
  submittedBy: string;
  isFeatured?: boolean;
  safetyLevel?: 'SAFE' | 'MODERATE_CAUTION' | 'HIGH_RISK_SEASONAL';
  safetyNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListingTemplate {
  id: string;
  name: string;
  module: ModuleKey;
  subCategory: string;
  description: string;
  defaultTitle: string;
  defaultSummary: string;
  defaultAttributes: Record<string, string | number | boolean>;
  defaultBlocks: ContentBlock[];
  defaultTags: string[];
}

export type AdStatus = 'PENDING' | 'ACTIVE' | 'EXPIRED';
export type AdPlacement = 'HERO_BANNER' | 'CATEGORY_TOP' | 'SIDEBAR_CARD' | 'INLINE_FEED';

export interface Advertisement {
  id: string;
  title: string;
  sponsorName: string;
  imageUrl: string;
  targetUrl: string;
  placement: AdPlacement;
  targetModule?: ModuleKey | 'ALL';
  durationType: '10_DAYS' | '30_DAYS' | 'CUSTOM';
  startDate: string;
  expiryDate: string;
  status: AdStatus;
  ctaText: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}