import React from 'react';
import { ShieldAlert } from 'lucide-react';

const ZONES = [
  {
    area: 'NH-10 (Teesta Bazaar – Rangpo Corridor)',
    risk: 'Monsoon Landslides & Shooting Stones',
    advice: 'Check highway advisories during June–September rains; avoid night driving in heavy fog.',
  },
  {
    area: 'High-Altitude Hill Passes (Sandakphu / Phalut)',
    risk: 'Sharp Temperature Drops & Steep Gradients',
    advice: 'Use high-clearance vehicles with experienced local drivers; carry warm layers year-round.',
  },
  {
    area: 'Core Forest & River Zones (Dooars)',
    risk: 'Wild Elephants & Sudden River Swells',
    advice: 'Never step out of vehicles in forest zones; stay clear of riverbanks during upstream rain.',
  },
];

export function SafetyAdvisories() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex items-center gap-2 text-amber-800 font-bold text-xs uppercase tracking-wider">
        <ShieldAlert className="w-4 h-4" /> Travel Safety & Risk Awareness
      </div>
      <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
        Potentially Risky Locations & Safety Tips
      </h2>
      <div className="mt-6 grid md:grid-cols-3 gap-5">
        {ZONES.map((z) => (
          <div key={z.area} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2">
            <p className="font-bold text-slate-900 text-sm">{z.area}</p>
            <p className="text-xs font-semibold text-amber-800">{z.risk}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{z.advice}</p>
          </div>
        ))}
      </div>
    </section>
  );
}