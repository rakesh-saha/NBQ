'use client';

import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { ModuleConfig } from '@/config/modules.config';
import { listingService } from '@/services/listingService';
import { Listing, PaginatedResponse } from '@/types/nbq.types';
import { ListingCard } from '@/components/common/ListingCard';
import { AdBanner } from '@/components/common/AdBanner';
import { EmptyState, LoadingGrid } from '@/components/common/StateViews';

interface ExplorerCriteria {
  subCategory: string;
  search: string;
  filters: Record<string, string | boolean>;
  sortBy: string;
}

export default function ModuleExplorerClient({ config }: { config: ModuleConfig }) {
  const [subCategory, setSubCategory] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [filters, setFilters] = useState<Record<string, string | boolean>>({});
  const [sortBy, setSortBy] = useState<string>(config.sortOptions[0].value);
  const [appliedCriteria, setAppliedCriteria] = useState<ExplorerCriteria>({
    subCategory: 'ALL',
    search: '',
    filters: {},
    sortBy: config.sortOptions[0].value,
  });
  const [page, setPage] = useState<number>(1);
  const [data, setData] = useState<PaginatedResponse<Listing> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const applySearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextCriteria = { subCategory, search: search.trim(), filters, sortBy };
    const sameFilters =
      JSON.stringify(Object.entries(appliedCriteria.filters).sort()) ===
      JSON.stringify(Object.entries(nextCriteria.filters).sort());
    if (
      appliedCriteria.subCategory === nextCriteria.subCategory &&
      appliedCriteria.search === nextCriteria.search &&
      appliedCriteria.sortBy === nextCriteria.sortBy &&
      sameFilters
    ) {
      return;
    }
    setAppliedCriteria(nextCriteria);
    setPage(1);
  };

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setLoading(true);
      setError(null);
      return listingService.getListings({
          module: config.key,
          subCategory: appliedCriteria.subCategory,
          search: appliedCriteria.search,
          filters: appliedCriteria.filters,
          sortBy: appliedCriteria.sortBy,
          page,
          pageSize: 6,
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
          setError(loadError instanceof Error ? loadError.message : 'Unable to load listings.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [config.key, appliedCriteria, page]);

  return (
    <main className="min-h-screen bg-white pb-16">
      <section className={`border-b ${config.accent.border} ${config.accent.badgeBg} py-10`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span
            className={`inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-white ${config.accent.badgeText} border ${config.accent.border}`}
          >
            {config.tagline}
          </span>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            {config.title}
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
            {config.description}
          </p>

          <form onSubmit={applySearch} className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${config.key} by title, district, locality, or tags...`}
                className={`w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 ${config.accent.ring}`}
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-medium text-slate-700"
            >
              {config.sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${config.accent.primary}`}
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSubCategory('ALL');
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                subCategory === 'ALL'
                  ? config.accent.primary
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              All {config.title.split(' ')[0]}
            </button>
            {config.subCategories.map((cat) => (
              <button
                type="button"
                key={cat}
                onClick={() => {
                  setSubCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  subCategory === cat
                    ? config.accent.primary
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1 space-y-5">
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4" /> Refine Results
              </h2>
              <button
                type="button"
                onClick={() => setFilters({})}
                className="text-xs text-slate-500 hover:text-slate-900 underline"
              >
                Reset
              </button>
            </div>

            {config.filters.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">{f.label}</label>
                {f.type === 'select' && (
                  <select
                    value={(filters[f.key] as string) || 'ALL'}
                    onChange={(e) => {
                      setFilters((prev) => ({ ...prev, [f.key]: e.target.value }));
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs"
                  >
                    <option value="ALL">All {f.label}s</option>
                    {f.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                )}
                {f.type === 'boolean' && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={Boolean(filters[f.key])}
                      onChange={(e) => {
                        setFilters((prev) => ({
                          ...prev,
                          [f.key]: e.target.checked ? true : '',
                        }));
                      }}
                      className="rounded border-slate-300"
                    />
                    Required / Available
                  </label>
                )}
              </div>
            ))}
          </div>

          <AdBanner placement="SIDEBAR_CARD" targetModule={config.key} />
        </aside>

        <section className="lg:col-span-3">
          {error ? (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              Could not load listings from the server: {error}
            </p>
          ) : loading ? (
            <LoadingGrid />
          ) : data && data.items.length > 0 ? (
            <>
              <p className="text-xs text-slate-500 mb-4">
                Showing <strong>{data.items.length}</strong> of{' '}
                <strong>{data.totalItems}</strong> verified listings
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {data.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-lg text-xs font-semibold ${
                        p === data.currentPage
                          ? config.accent.primary
                          : 'border border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <EmptyState message="No matching listings found. Try clearing filters or searching another district." />
          )}
        </section>
      </div>
    </main>
  );
}