import React, { Suspense } from 'react';
import ListingDetailView from './ListingDetailView';

type RouteParams = { module: string; slug: string };

export const dynamicParams = true;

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
