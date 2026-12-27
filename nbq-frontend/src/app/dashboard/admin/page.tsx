// src/app/dashboard/admin/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { listingService } from '@/services/listingService';
import { Listing, ListingStatus } from '@/types/nbq.types';

export default function AdminDashboardPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = async () => {
    try {
      setError(null);
      setListings(await listingService.getAllListings({ includeUnapproved: true }));
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    listingService.getAllListings({ includeUnapproved: true })
      .then((results) => {
        if (active) setListings(results);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load listings.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setStatus = async (id: string, status: ListingStatus) => {
    try {
      setUpdatingId(id);
      setError(null);
      await listingService.updateListingStatus(id, status);
      await reload();
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to update listing status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Admin Listing Moderation</h1>
        <p className="text-xs text-slate-600 mt-1">
          Only APPROVED listings appear on public discovery routes.
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Listings Moderation Queue</h2>
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
        {loading && <p className="text-sm text-slate-500">Loading listings from the server...</p>}
        {!loading && !error && listings.length === 0 && (
          <p className="text-sm text-slate-500">No listings are waiting in the moderation queue.</p>
        )}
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
                  disabled={updatingId === item.id}
                  onClick={() => setStatus(item.id, 'APPROVED')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  disabled={updatingId === item.id}
                  onClick={() => setStatus(item.id, 'CHANGES_REQUESTED')}
                  className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold disabled:opacity-50"
                >
                  Request Changes
                </button>
                <button
                  disabled={updatingId === item.id}
                  onClick={() => setStatus(item.id, 'REJECTED')}
                  className="px-3 py-1.5 rounded-lg bg-rose-100 text-rose-800 text-xs font-semibold disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

    </main>
  );
}