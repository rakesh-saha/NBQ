// src/services/adService.ts
import { INITIAL_ADS } from '@/mock/ads.mock';
import { Advertisement, AdPlacement, AdStatus, ModuleKey } from '@/types/nbq.types';

let adStore: Advertisement[] = [...INITIAL_ADS];

export const adService = {
  async getAds(placement?: AdPlacement, module?: ModuleKey): Promise<Advertisement[]> {
    return adStore.filter((ad) => {
      if (ad.status !== 'ACTIVE') return false;
      if (placement && ad.placement !== placement) return false;
      if (module && ad.targetModule && ad.targetModule !== 'ALL' && ad.targetModule !== module) {
        return false;
      }
      return true;
    });
  },

  async getAllAds(): Promise<Advertisement[]> {
    return [...adStore];
  },

  async createAd(ad: Omit<Advertisement, 'id'>): Promise<Advertisement> {
    const created: Advertisement = { ...ad, id: `ad-${Date.now()}` };
    adStore = [created, ...adStore];
    return created;
  },

  async updateAdStatus(id: string, status: AdStatus): Promise<void> {
    adStore = adStore.map((item) => (item.id === id ? { ...item, status } : item));
  },
};