'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { listingService } from '@/services/listingService';
import { Listing } from '@/types/nbq.types';
import { ListingCard } from '@/components/common/ListingCard';
import { SeasonalCalendar } from '@/components/home/SeasonalCalendar';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [listingError, setListingError] = useState<string | null>(null);

  useEffect(() => {
    listingService.getListings({ page: 1, pageSize: 6, sortBy: 'featured' })
      .then((res) => setFeatured(res.items))
      .catch((loadError: unknown) => {
        setListingError(
          loadError instanceof Error ? loadError.message : 'Unable to load featured listings.'
        );
      });
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/tourism?search=${encodeURIComponent(query.trim())}`);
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
              Explore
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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-slate-900">Featured Across North Bengal</h2>
          <Link href="/tourism" className="text-sm font-semibold text-emerald-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((item) => (
            <ListingCard key={item.id} listing={item} />
          ))}
        </div>
        {listingError && (
          <p role="alert" className="mt-4 text-sm text-rose-700">
            Featured listings could not be loaded from the server: {listingError}
          </p>
        )}
      </section>

      {/* Seasonal Weather & Safety */}
      <SeasonalCalendar />
    </main>
  );
}