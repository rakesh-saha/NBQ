import React, { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { MODULES_CONFIG } from '@/config/modules.config';
import { ModuleKey } from '@/types/nbq.types';
import ModuleExplorerClient from './ModuleExplorerClient';

export function generateStaticParams() {
  return Object.keys(MODULES_CONFIG).map((module) => ({
    module,
  }));
}

export const dynamicParams = true;

async function ResolvedModuleExplorer({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const config = MODULES_CONFIG[module as ModuleKey];

  if (!config) return notFound();

  return <ModuleExplorerClient key={config.key} config={config} />;
}

export default function DynamicModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-12 text-sm text-slate-500">
          Loading module...
        </div>
      }
    >
      <ResolvedModuleExplorer params={params} />
    </Suspense>
  );
}
