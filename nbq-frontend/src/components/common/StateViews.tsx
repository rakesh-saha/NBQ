import React from 'react';

export function LoadingGrid() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-72 rounded-2xl bg-slate-100 animate-pulse" />
      ))}
    </div>
  );
}

export function EmptyState({ message = 'No records found.' }: { message?: string }) {
  return (
    <div className="py-12 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/50">
      <p className="text-sm font-semibold text-slate-800">{message}</p>
    </div>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <div className="py-10 px-4 text-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-800 text-sm">
      {message}
    </div>
  );
}