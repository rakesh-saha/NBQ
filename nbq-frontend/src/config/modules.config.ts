import { ModuleKey } from '@/types/nbq.types';

export interface FilterDefinition {
  key: string;
  label: string;
  type: 'select' | 'range' | 'boolean';
  options?: string[];
}

export interface ModuleConfig {
  key: ModuleKey;
  title: string;
  tagline: string;
  description: string;
  accent: {
    primary: string;      // Tailwind text/bg token
    badgeBg: string;
    badgeText: string;
    border: string;
    ring: string;
  };
  subCategories: string[];
  filters: FilterDefinition[];
  sortOptions: { label: string; value: string }[];
}

export const MODULES_CONFIG: Record<ModuleKey, ModuleConfig> = {
  tourism: {
    key: 'tourism',
    title: 'North Bengal Tourism & Trails',
    tagline: 'Mist-clad peaks, emerald tea valleys, rivers & wildlife sanctuaries',
    description:
      'Explore curated destinations across Darjeeling, Kalimpong, and the Dooars—complete with seasonal guides and route safety advisories.',
    accent: {
      primary: 'bg-emerald-700 hover:bg-emerald-800 text-white',
      badgeBg: 'bg-emerald-50',
      badgeText: 'text-emerald-800',
      border: 'border-emerald-200',
      ring: 'focus:ring-emerald-600',
    },
    subCategories: [
      'Hill Stations',
      'Mountains & Viewpoints',
      'Rivers & Waterfalls',
      'Forests & Wildlife',
      'Travel Guides',
    ],
    filters: [
      {
        key: 'district',
        label: 'District',
        type: 'select',
        options: ['Darjeeling', 'Kalimpong', 'Jalpaiguri', 'Alipurduar', 'Cooch Behar'],
      },
      {
        key: 'bestSeason',
        label: 'Best Season',
        type: 'select',
        options: ['Oct - Dec', 'Mar - May', 'Year Round', 'Winter Only'],
      },
      {
        key: 'safetyLevel',
        label: 'Terrain Safety',
        type: 'select',
        options: ['SAFE', 'MODERATE_CAUTION', 'HIGH_RISK_SEASONAL'],
      },
    ],
    sortOptions: [
      { label: 'Featured First', value: 'featured' },
      { label: 'Recently Updated', value: 'newest' },
      { label: 'Title (A-Z)', value: 'title_asc' },
    ],
  },

  properties: {
    key: 'properties',
    title: 'Land & Property Discovery',
    tagline: 'Verified plots, tea-garden adjacent land, homes & commercial spaces',
    description:
      'Discover empty land for sale, residential buildings, and commercial rentals across Siliguri, Jalpaiguri, and the Himalayan foothills.',
    accent: {
      primary: 'bg-amber-700 hover:bg-amber-800 text-white',
      badgeBg: 'bg-amber-50',
      badgeText: 'text-amber-800',
      border: 'border-amber-200',
      ring: 'focus:ring-amber-600',
    },
    subCategories: [
      'Empty Land for Sale',
      'Houses & Buildings for Sale',
      'Residential Rent',
      'Commercial Rent',
    ],
    filters: [
      {
        key: 'district',
        label: 'District',
        type: 'select',
        options: ['Siliguri', 'Jalpaiguri', 'Darjeeling', 'Kalimpong', 'Alipurduar'],
      },
      {
        key: 'purpose',
        label: 'Property Purpose',
        type: 'select',
        options: ['Sale', 'Rent', 'Lease'],
      },
      {
        key: 'roadAccess',
        label: 'Paved Road Access',
        type: 'boolean',
      },
    ],
    sortOptions: [
      { label: 'Newest Listings', value: 'newest' },
      { label: 'Price: Low to High', value: 'price_asc' },
      { label: 'Price: High to Low', value: 'price_desc' },
    ],
  },

  stays: {
    key: 'stays',
    title: 'Stays, Resorts & Event Venues',
    tagline: 'Heritage bungalows, eco-homestays, luxury resorts & marriage halls',
    description:
      'Book authentic hillside homestays, forest lodges, and spacious banquet or community halls for weddings and conferences.',
    accent: {
      primary: 'bg-indigo-700 hover:bg-indigo-800 text-white',
      badgeBg: 'bg-indigo-50',
      badgeText: 'text-indigo-800',
      border: 'border-indigo-200',
      ring: 'focus:ring-indigo-600',
    },
    subCategories: [
      'Hotels & Resorts',
      'Homestays',
      'Forest Lodges',
      'Mansions & Heritage Stays',
      'Marriage & Banquet Halls',
    ],
    filters: [
      {
        key: 'district',
        label: 'District',
        type: 'select',
        options: ['Darjeeling', 'Kalimpong', 'Jalpaiguri', 'Alipurduar', 'Siliguri', 'Cooch Behar'],
      },
      {
        key: 'parking',
        label: 'Dedicated Parking',
        type: 'boolean',
      },
    ],
    sortOptions: [
      { label: 'Featured Stays', value: 'featured' },
      { label: 'Tariff: Low to High', value: 'price_asc' },
      { label: 'Tariff: High to Low', value: 'price_desc' },
    ],
  },

  local: {
    key: 'local',
    title: 'Local Businesses, Dining & Services',
    tagline: 'Support North Bengal eateries, artisan shops, bakeries & local services',
    description:
      'Find iconic Himalayan cafes, regional bakeries, handicraft stores, local events, and trusted service providers.',
    accent: {
      primary: 'bg-teal-700 hover:bg-teal-800 text-white',
      badgeBg: 'bg-teal-50',
      badgeText: 'text-teal-800',
      border: 'border-teal-200',
      ring: 'focus:ring-teal-600',
    },
    subCategories: ['Restaurants & Cafes', 'Shops & Bakeries', 'Local Services', 'Events & Fairs'],
    filters: [
      {
        key: 'district',
        label: 'District',
        type: 'select',
        options: ['Siliguri', 'Darjeeling', 'Kalimpong', 'Jalpaiguri', 'Alipurduar', 'Cooch Behar'],
      },
      {
        key: 'homeDelivery',
        label: 'Delivery / On-Site Service',
        type: 'boolean',
      },
    ],
    sortOptions: [
      { label: 'Popular First', value: 'featured' },
      { label: 'Recently Added', value: 'newest' },
    ],
  },
};