// src/app/dashboard/user/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { listingService } from '@/services/listingService';
import { Listing } from '@/types/nbq.types';

export default function UserDashboardPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listingService.getAllListings({ includeUnapproved: true })
      .then(setItems)
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load submissions.');
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">User Dashboard</h1>
          <p className="text-xs text-slate-600 mt-1">Track submission status and history.</p>
        </div>
        <Link href="/submit" className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold">
          + New Listing
        </Link>
      </div>

      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {loading && <p className="text-sm text-slate-500">Loading submissions from the server...</p>}
      <div className="overflow-x-auto border border-slate-200 rounded-2xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
            <tr>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Module</th>
              <th className="p-3.5">District</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="p-3.5 font-semibold text-slate-900">{item.title}</td>
                <td className="p-3.5 capitalize">{item.module}</td>
                <td className="p-3.5">{item.location.district}</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-1 rounded-full font-semibold bg-slate-100 text-slate-800">
                    {item.status}
                  </span>
                </td>
                <td className="p-3.5 text-slate-500">{item.updatedAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}