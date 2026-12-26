import React, { Suspense } from 'react';
import ListingDetailView from './ListingDetailView';

type RouteParams = { module: string; slug: string };

// Replace this with an import from your @/mock or @/services helper
function getLocalListingParams(): RouteParams[] {
  // Example matching your NBQ domain:
  return [
    { module: 'stays', slug: 'tiger-hill-sunrise-stay' },
    { module: 'cafes', slug: 'kalimpong-artisan-bakery' },
  ];
}

export function generateStaticParams(): RouteParams[] {
  // Current FE-only phase: pre-render known slugs from local/mock data.
  // Later, when BE is live, you can either fetch slugs here at build time
  // (if BE is reachable during CI) or keep a curated list + client fallback.
  return getLocalListingParams();
}

// Optional: set to false if you want strict static-only routes;
// leave omitted/true if you plan to handle unknown slugs client-side later.
export const dynamicParams = false;

async function ResolvedDetail({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { module, slug } = await params;
  return <ListingDetailView module={module} slug={slug} />;
}

export default function ListingDetailPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-12 text-sm text-slate-500">
          Loading listing details...
        </div>
      }
    >
      <ResolvedDetail params={params} />
    </Suspense>
  );
}
