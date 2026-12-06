import React from 'react';

export default function ApiDocsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Spring Boot REST Integration Notes</h1>
      <p className="text-sm text-slate-600">
        Set <code>NEXT_PUBLIC_USE_MOCK_API=false</code> and <code>NEXT_PUBLIC_API_BASE_URL</code> to connect this frontend to your Spring Boot service:
      </p>
      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
        <li><code>GET /api/v1/listings</code> — Supports module, subCategory, search, sort, and page parameters.</li>
        <li><code>GET /api/v1/listings/&#123;slug&#125;</code> — Returns full listing details, content blocks, and contact info.</li>
        <li><code>POST /api/v1/listings</code> — Creates a new user submission with initial <code>PENDING</code> status.</li>
        <li><code>PATCH /api/v1/admin/listings/&#123;id&#125;/status</code> — Updates approval status to <code>APPROVED</code>, <code>REJECTED</code>, or <code>CHANGES_REQUESTED</code>.</li>
      </ul>
    </main>
  );
}