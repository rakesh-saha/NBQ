// src/app/dashboard/admin/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { listingService } from '@/services/listingService';
import { adService } from '@/services/adService';
import { Advertisement, Listing, ListingStatus } from '@/types/nbq.types';

export default function AdminDashboardPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [ads, setAds] = useState<Advertisement[]>([]);

  const reload = async () => {
    const res = await listingService.getListings({ includeUnapproved: true, pageSize: 50 });
    const adList = await adService.getAllAds();
    setListings(res.items);
    setAds(adList);
  };

  useEffect(() => {
    reload();
  }, []);

  const setStatus = async (id: string, status: ListingStatus) => {
    await listingService.updateListingStatus(id, status);
    await reload();
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Approval & Campaigns</h1>
        <p className="text-xs text-slate-600 mt-1">
          Only APPROVED listings appear on public discovery routes.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Listings Moderation Queue</h2>
        <div className="space-y-2.5">
          {listings.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">
                  {item.module} • {item.location.district} • Current: <strong>{item.status}</strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStatus(item.id, 'APPROVED')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                >
                  Approve
                </button>
                <button
                  onClick={() => setStatus(item.id, 'CHANGES_REQUESTED')}
                  className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold"
                >
                  Request Changes
                </button>
                <button
                  onClick={() => setStatus(item.id, 'REJECTED')}
                  className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Advertisement Campaigns ({ads.length})</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {ads.map((ad) => (
            <div key={ad.id} className="p-4 rounded-xl border border-slate-200 space-y-1">
              <p className="text-xs font-bold uppercase text-amber-800">{ad.status} • {ad.durationType}</p>
              <p className="text-sm font-bold text-slate-900">{ad.title}</p>
              <p className="text-xs text-slate-500">{ad.startDate} → {ad.expiryDate}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}