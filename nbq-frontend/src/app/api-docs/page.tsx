import React from 'react';

export default function ApiDocsPage() {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Spring Boot REST Integration Notes</h1>
      <p className="text-sm text-slate-600">
        Listing reads, submissions, and moderation use the Spring Boot API. Requests go through Next.js at the same origin and are proxied to <code>API_PROXY_TARGET</code> (default: <code>http://localhost:8080</code>):
      </p>
      <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
        <li><code>GET /api/v1/listings</code> — Supports module, subCategory, search, sort, page, and listing filter parameters.</li>
        <li><code>GET /api/v1/listings/&#123;slug&#125;</code> — Returns full listing details, content blocks, and contact info.</li>
        <li>
          <code>POST /api/v1/listings</code> — Accepts <code>multipart/form-data</code>: a JSON <code>listing</code> part and uploaded image parts named <code>image.&#123;blockId&#125;.&#123;index&#125;</code>. The listing uses <code>upload:image.&#123;blockId&#125;.&#123;index&#125;</code> references for uploaded block images and cover images. The frontend converts larger JPEG, PNG, and WebP files to WebP (up to 1600 px, target 500 KB per image; source limit 25 MB). The API stores each file, replaces those references with persisted image URLs, and returns the listing; subsequent GET responses contain those URLs. Upload limits are 10 MB per image and 50 MB per request.
        </li>
        <li>Local image files are stored in <code>C:\Projec_coding\image_nbq</code> by default; set <code>NBQ_UPLOAD_DIR</code> to override it or use the existing Cloudflare R2 configuration later.</li>
        <li><code>PATCH /api/v1/admin/listings/&#123;id&#125;/status</code> — Updates approval status to <code>APPROVED</code>, <code>REJECTED</code>, or <code>CHANGES_REQUESTED</code>.</li>
      </ul>
    </main>
  );
}