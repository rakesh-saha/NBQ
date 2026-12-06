import React, { Suspense } from 'react';
import ListingDetailView from './ListingDetailView';

async function ResolvedDetail({
  params,
}: {
  params: Promise<{ module: string; slug: string }>;
}) {
  const { module, slug } = await params;
  return <ListingDetailView module={module} slug={slug} />;
}

export default function ListingDetailPage({
  params,
}: {
  params: Promise<{ module: string; slug: string }>;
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