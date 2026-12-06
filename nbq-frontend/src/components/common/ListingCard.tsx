import React from 'react';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { MODULES_CONFIG } from '@/config/modules.config';
import { Listing } from '@/types/nbq.types';

export function ListingCard({ listing }: { listing: Listing }) {
  const config = MODULES_CONFIG[listing.module];

  return (
    <Link
      href={`/${listing.module}/${listing.slug}`}
      className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-md transition"
    >
      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={listing.coverImage}
          alt={listing.title}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          <span
            className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${config.accent.badgeBg} ${config.accent.badgeText}`}
          >
            {listing.subCategory}
          </span>
          <h3 className="font-bold text-slate-900 text-base line-clamp-1 group-hover:text-emerald-800 transition-colors">
            {listing.title}
          </h3>
          <p className="text-xs text-slate-600 line-clamp-2">{listing.summary}</p>
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-500 pt-2 border-t border-slate-100">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span className="truncate">
            {listing.location.locality}, {listing.location.district}
          </span>
        </div>
      </div>
    </Link>
  );
}