'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, PlusCircle, ShieldCheck, User } from 'lucide-react';
import logo from '@/app/icon.jpg';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/tourism', label: 'Tourism' },
  { href: '/properties', label: 'Properties' },
  { href: '/stays', label: 'Stays & Venues' },
  { href: '/local', label: 'Local Discovery' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-900 shadow-sm group-hover:scale-105 transition-transform">
            <Image
              src={logo}
              alt="NBQ logo"
              fill
              priority
              sizes="40px"
              className="object-cover object-center"
            />
          </div>
          <div className="leading-tight">
            <span className="block font-bold text-slate-900 text-base tracking-tight">
              North Bengal Quotient
            </span>
            <span className="block text-[11px] text-slate-500 font-medium">
              Hills • Dooars • Plains
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => {
            const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  active ? 'text-emerald-700 font-semibold' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/dashboard/user"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <User className="w-3.5 h-3.5" /> User Portal
          </Link>
          <Link
            href="/dashboard/admin"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-950 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Admin
          </Link>
          <Link
            href="/submit"
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2.5 rounded-lg shadow-xs transition"
          >
            <PlusCircle className="w-4 h-4" /> Add Listing
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          aria-label="Toggle Menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-5 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700 hover:text-emerald-700"
            >
              {link.label}
            </Link>
          ))}
          <hr className="border-slate-100" />
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href="/dashboard/user"
              onClick={() => setMobileOpen(false)}
              className="text-center py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              User Dashboard
            </Link>
            <Link
              href="/dashboard/admin"
              onClick={() => setMobileOpen(false)}
              className="text-center py-2 text-xs font-medium border border-slate-200 rounded-lg"
            >
              Admin Approval
            </Link>
          </div>
          <Link
            href="/submit"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 text-sm font-semibold bg-emerald-700 text-white rounded-lg"
          >
            + Submit New Listing
          </Link>
        </div>
      )}
    </header>
  );
}