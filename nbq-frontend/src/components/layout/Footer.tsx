import React from 'react';
import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-2">
          <p className="font-bold text-slate-900 text-base">North Bengal Quotient (NBQ)</p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Discover destinations, plots and properties, stays and banquet venues, and local businesses across North Bengal.
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Discovery Modules</p>
          <ul className="space-y-1.5 text-xs">
            <li><Link href="/tourism" className="hover:text-emerald-700">Tourism & Trails</Link></li>
            <li><Link href="/properties" className="hover:text-emerald-700">Land & Properties</Link></li>
            <li><Link href="/stays" className="hover:text-emerald-700">Stays & Venues</Link></li>
            <li><Link href="/local" className="hover:text-emerald-700">Local Discovery</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Creator & Admin</p>
          <ul className="space-y-1.5 text-xs">
            <li><Link href="/submit" className="hover:text-emerald-700">Add Listing</Link></li>
            <li><Link href="/dashboard/user" className="hover:text-emerald-700">User Dashboard</Link></li>
            <li><Link href="/dashboard/admin" className="hover:text-emerald-700">Admin Dashboard</Link></li>
            <li><Link href="/api-docs" className="hover:text-emerald-700">API & Backend Notes</Link></li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-semibold text-slate-900">Contact NBQ</p>
          <p className="text-xs text-slate-600">Sevoke Road Hub, Siliguri, West Bengal</p>
          <p className="text-xs text-slate-600">Email: contact@nbq.example.com</p>
          <p className="text-xs text-slate-600">Helpline: +91-98000-00000</p>
        </div>
      </div>
      <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        © 2026 North Bengal Quotient (NBQ). All rights reserved.
      </div>
    </footer>
  );
}