'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { listingService } from '@/services/listingService';
import { Listing, PaginatedResponse } from '@/types/nbq.types';
import { ListingCard } from '@/components/common/ListingCard';
import { SeasonalCalendar } from '@/components/home/SeasonalCalendar';
import { EmptyState, LoadingGrid } from '@/components/common/StateViews';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedResponse<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [listingError, setListingError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.resolve()
      .then(() => {
        if (!active) return null;
        setLoading(true);
        setListingError(null);
        return listingService.getListings({
          search: appliedSearch,
          page,
          pageSize: 6,
          sortBy: 'featured',
        });
      })
      .then((res) => {
        if (active && res) {
          setData(res);
          setLoading(false);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setListingError(
            loadError instanceof Error ? loadError.message : 'Unable to load featured listings.'
          );
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [appliedSearch, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSearch = query.trim();
    if (nextSearch === appliedSearch) return;
    setAppliedSearch(nextSearch);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-emerald-950 to-slate-900 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
            North Bengal Quotient (NBQ)
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Tourism trails, land and property listings, homestays, event venues, and local businesses across Darjeeling, Kalimpong, Siliguri, and the Dooars.
          </p>
          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2 pt-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Darjeeling, Dooars, plots, homestays..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-semibold transition"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-2 pt-2 text-xs">
            <Link href="/tourism" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20">
              Tourism & Trails
            </Link>
            <Link href="/properties" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20">
              Land & Properties
            </Link>
            <Link href="/stays" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20">
              Stays & Venues
            </Link>
            <Link href="/local" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20">
              Local Businesses
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900">
            {appliedSearch ? 'Search Results Across North Bengal' : 'Featured Across North Bengal'}
          </h2>
        </div>
        {listingError ? (
          <p role="alert" className="mt-4 text-sm text-rose-700">
            Featured listings could not be loaded from the server: {listingError}
          </p>
        ) : loading ? (
          <LoadingGrid />
        ) : data && data.items.length > 0 ? (
          <>
            {appliedSearch && (
              <p className="mb-4 text-xs text-slate-500">
                Showing <strong>{data.items.length}</strong> of <strong>{data.totalItems}</strong>{' '}
                listings matching “{appliedSearch}”
              </p>
            )}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.items.map((item) => (
                <ListingCard key={item.id} listing={item} />
              ))}
            </div>
            {data.totalPages > 1 && (
              <nav aria-label="Listing pages" className="mt-10 flex items-center justify-center gap-2">
                {Array.from({ length: data.totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    type="button"
                    key={pageNumber}
                    aria-current={pageNumber === page ? 'page' : undefined}
                    onClick={() => setPage(pageNumber)}
                    className={`w-9 h-9 rounded-lg text-xs font-semibold ${
                      pageNumber === page
                        ? 'bg-emerald-700 text-white'
                        : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
              </nav>
            )}
          </>
        ) : (
          <EmptyState message="No matching listings found. Try another search." />
        )}
      </section>

      {/* Seasonal Weather & Safety */}
      <SeasonalCalendar />
    </main>
  );
}