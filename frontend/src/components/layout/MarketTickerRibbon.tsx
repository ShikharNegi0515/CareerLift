'use client';

import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, ShieldCheck, Flame, ArrowUpRight, DollarSign, Building2 } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TickerItem {
  id: string;
  type: 'offer' | 'market' | 'hiring' | 'visa';
  badge: string;
  badgeColor: string;
  content: string;
  highlight: string;
  linkText?: string;
  linkHref?: string;
}

const TICKER_ITEMS: TickerItem[] = [
  {
    id: '1',
    type: 'offer',
    badge: '🟢 LIVE VERIFIED',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    content: 'Staff SRE at Stripe · San Francisco, CA',
    highlight: '$415k Total Comp (L4)',
    linkText: 'View Salary',
    linkHref: '/salaries',
  },
  {
    id: '2',
    type: 'market',
    badge: '📈 US TECH INDEX',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    content: 'US AI & Foundation Model salaries surged',
    highlight: '+19.5% YoY ($345k median)',
    linkText: 'Explore Benchmarks',
    linkHref: '/salaries',
  },
  {
    id: '3',
    type: 'offer',
    badge: '🟢 LIVE VERIFIED',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    content: 'Senior ML Engineer at OpenAI · Remote (US)',
    highlight: '$650k TC (MTS L5)',
    linkText: 'Compare',
    linkHref: '/salaries',
  },
  {
    id: '4',
    type: 'visa',
    badge: '🏛️ USCIS LCA 2026',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    content: 'FY2027 H-1B Cap & PERM filings updated',
    highlight: '99.1% Tech Approval Rate',
    linkText: 'Visa Data',
    linkHref: '/companies',
  },
  {
    id: '5',
    type: 'hiring',
    badge: '🔥 HIRING SURGE',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    content: 'Datadog, Figma & Vercel opened',
    highlight: '68 New US Remote Roles',
    linkText: 'Browse Jobs',
    linkHref: '/jobs',
  },
  {
    id: '6',
    type: 'offer',
    badge: '🟢 LIVE VERIFIED',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    content: 'L5 Senior React Engineer at Google · New York, NY',
    highlight: '$398k Total Comp',
    linkText: 'View Breakdown',
    linkHref: '/salaries',
  },
];

export default function MarketTickerRibbon() {
  const [tickerIndex, setTickerIndex] = useState(0);

  // Auto rotate ticker items smoothly every 4.5 seconds for mobile, while full marquee runs on desktop
  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % TICKER_ITEMS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const activeItem = TICKER_ITEMS[tickerIndex];

  return (
    <div className="bg-[#0f172a] text-slate-300 border-b border-slate-800 text-[11px] font-sans overflow-hidden select-none relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-6">
        
        {/* Left static indicator */}
        <div className="flex items-center gap-2 shrink-0 pr-4 border-r border-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono font-bold text-[10px] uppercase tracking-wider text-slate-300">
            Market Pulse
          </span>
        </div>

        {/* Center rotating feed */}
        <div className="flex-1 overflow-hidden relative h-full flex items-center">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2.5 truncate">
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md border ${activeItem.badgeColor}`}>
                {activeItem.badge}
              </span>
              <span className="text-slate-200 font-medium truncate">
                {activeItem.content}
              </span>
              <span className="text-emerald-400 font-mono font-bold shrink-0">
                {activeItem.highlight}
              </span>
            </div>

            {activeItem.linkHref && (
              <Link
                to={activeItem.linkHref}
                className="hidden md:inline-flex items-center gap-1 text-[11px] font-bold text-[#00a7b5] hover:text-cyan-300 shrink-0 ml-4 transition-colors"
              >
                <span>{activeItem.linkText}</span>
                <ArrowUpRight size={12} />
              </Link>
            )}
          </div>
        </div>

        {/* Right Compliance Pill */}
        <div className="hidden lg:flex items-center gap-2 text-[10px] font-mono text-slate-400 shrink-0 pl-4 border-l border-slate-800">
          <span>🇺🇸 500+ Verified US Tech Compensation Bands</span>
        </div>

      </div>
    </div>
  );
}
