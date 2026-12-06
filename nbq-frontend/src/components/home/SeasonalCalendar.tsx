'use client';

import React, { useState } from 'react';
import { CloudRain, Sun, Snowflake, AlertTriangle } from 'lucide-react';

const SEASONS = [
  {
    months: 'Oct – Dec (Autumn & Early Winter)',
    weather: '8°C – 20°C • Crystal-clear Kanchenjunga views, dry trails',
    idealFor: 'Tiger Hill sunrise, Sandakphu trek, Gorumara & Jaldapara safaris',
    riskLevel: 'Low Risk',
    advisory: 'Peak tourist rush; book homestays and forest safari permits in advance.',
    icon: Sun,
  },
  {
    months: 'Jan – Feb (Peak Winter)',
    weather: '1°C – 14°C • Frosty mornings, occasional snowfall in upper Darjeeling/Lava',
    idealFor: 'Snow viewpoints, orange orchards in Mirik & Sittong, birdwatching',
    riskLevel: 'Moderate Caution',
    advisory: 'Carry heavy thermals; black ice possible on high-altitude roads past 4 PM.',
    icon: Snowflake,
  },
  {
    months: 'Mar – May (Spring & Summer Escape)',
    weather: '14°C – 26°C • Blooming rhododendrons, first-flush tea plucking',
    idealFor: 'Kalimpong nurseries, Mirik Lake, Samsing, Suntalekhola',
    riskLevel: 'Low Risk',
    advisory: 'Afternoon mist is common; morning sightseeing yields best mountain visibility.',
    icon: Sun,
  },
  {
    months: 'Jun – Sep (Monsoon)',
    weather: '18°C – 28°C • Heavy rainfall, lush waterfalls, closed core forest zones',
    idealFor: 'Tea tourism retreats, monsoon waterfalls (Changey, Jhalong)',
    riskLevel: 'High Risk Advisory',
    advisory:
      'NH-10 (Teesta corridor) and steep hill roads are prone to landslides. Dooars core safaris remain closed June 16 – Sept 15.',
    icon: CloudRain,
  },
];

export function SeasonalCalendar() {
  const [selected, setSelected] = useState(0);
  const active = SEASONS[selected];
  const Icon = active.icon;

  return (
    <section className="py-16 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Month-Wise Weather & Travel Safety Guide
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Plan around Himalayan visibility windows, Dooars forest opening dates, and monsoon terrain advisories.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {SEASONS.map((s, idx) => (
            <button
              key={s.months}
              onClick={() => setSelected(idx)}
              className={`p-4 rounded-xl text-left border transition ${
                selected === idx
                  ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-emerald-400'
              }`}
            >
              <p className="text-xs font-bold">{s.months.split('(')[0]}</p>
              <p
                className={`text-[11px] mt-0.5 ${
                  selected === idx ? 'text-emerald-100' : 'text-slate-500'
                }`}
              >
                {s.months.split('(')[1]?.replace(')', '')}
              </p>
            </button>
          ))}
        </div>

        <div className="mt-6 p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 grid md:grid-cols-3 gap-6 items-center">
          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
              <Icon className="w-5 h-5" /> {active.months}
            </div>
            <p className="text-sm text-slate-700">
              <strong>Climate:</strong> {active.weather}
            </p>
            <p className="text-sm text-slate-700">
              <strong>Recommended Experiences:</strong> {active.idealFor}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs uppercase">
              <AlertTriangle className="w-4 h-4" /> {active.riskLevel}
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">{active.advisory}</p>
          </div>
        </div>
      </div>
    </section>
  );
}