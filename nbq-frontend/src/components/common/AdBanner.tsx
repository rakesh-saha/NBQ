import React from 'react';
import Link from 'next/link';
import { ModuleKey } from '@/types/nbq.types';

interface AdBannerProps {
  placement: 'HERO_BANNER' | 'CATEGORY_TOP' | 'SIDEBAR_CARD' | 'INLINE_FEED';
  targetModule?: ModuleKey | 'ALL';
}

export function AdBanner({ placement, targetModule = 'ALL' }: AdBannerProps) {
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-800">
        <span>Sponsored • {placement.replace(/_/g, ' ')}</span>
        <span>{targetModule}</span>
      </div>
      <p className="text-sm font-bold text-slate-900">
        Promote Your North Bengal Property or Stay
      </p>
      <p className="text-xs text-slate-600">
        Run 10-day, 30-day, or custom-duration campaigns targeted to travelers and buyers.
      </p>
      <Link
        href="/submit"
        className="inline-block text-xs font-semibold text-amber-900 underline pt-1"
      >
        List or advertise on NBQ →
      </Link>
    </div>
  );
}