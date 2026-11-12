'use client';

import React, { useState } from 'react';
import { Star, Quote, ChevronLeft, ChevronRight, CheckCircle2, Building, ShieldCheck, Sparkles } from 'lucide-react';

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  badge: string;
  text: string;
  avatar: string;
  avatarColor: string;
  metrics: string;
}

const TESTIMONIALS_DATA: Testimonial[] = [
  {
    id: 1,
    name: 'David K.',
    role: 'Senior Staff Engineer',
    company: 'Datadog (Remote, Austin)',
    badge: 'Candidate Story',
    text: 'CareerLift bypassed the entire third-party recruiter black hole. I applied directly to the hiring manager on Tuesday, had my system design loop Friday, and signed my offer in 10 days.',
    avatar: 'DK',
    avatarColor: 'from-cyan-500 to-teal-600',
    metrics: 'Hired in 10 Days &bull; $210k Base',
  },
  {
    id: 2,
    name: 'Elena Rostova',
    role: 'Staff Product Designer',
    company: 'Figma (San Francisco)',
    badge: 'Verified Salary Offer',
    text: 'Pay transparency was 100% accurate. The base, RSUs, and 401(k) details listed on the CareerLift posting were identical to the final offer letter. Best job search experience in US tech.',
    avatar: 'ER',
    avatarColor: 'from-purple-500 to-indigo-600',
    metrics: '100% Pay Accuracy &bull; 0 Ghosting',
  },
  {
    id: 3,
    name: 'Marcus Sterling',
    role: 'Co-founder & CTO',
    company: 'TraceAI (YC W24)',
    badge: 'Founder & Recruiter',
    text: 'As a fast-growing seed-stage team, we hired two Senior Go/Kubernetes engineers within 2 weeks. The candidate quality is noticeably higher than LinkedIn or Indeed.',
    avatar: 'MS',
    avatarColor: 'from-emerald-500 to-teal-700',
    metrics: '2 Key Hires in 14 Days',
  },
];

export const TestimonialsSection: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section className="py-24 relative overflow-hidden bg-gradient-to-b from-white via-[#f4fafb] to-white border-b border-slate-200/80">
      {/* Background ambient mesh elements */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#00a7b5]/8 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full bg-emerald-500/6 blur-3xl pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-bold uppercase tracking-wider mb-4 shadow-2xs">
            <Sparkles size={14} className="text-[#00a7b5]" />
            <span>Real Outcomes &bull; Verified Reviews</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-slate-900 tracking-tight leading-tight">
            Loved by High-Impact <span className="bg-gradient-to-r from-[#00a7b5] to-teal-600 bg-clip-text text-transparent">Candidates & Founders</span>
          </h2>

          <p className="text-base text-slate-600 mt-4 leading-relaxed max-w-2xl mx-auto">
            Direct access to hiring managers, full compensation transparency, and zero spam agencies.
          </p>
        </div>

        {/* 3 Elevated Glass Testimonial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12">
          {TESTIMONIALS_DATA.map((t, idx) => (
            <div
              key={t.id}
              className="relative flex flex-col justify-between p-7 lg:p-8 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 group overflow-hidden"
            >
              {/* Top Accent Gradient Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00a7b5] via-teal-400 to-emerald-400 opacity-60 group-hover:opacity-100 transition-opacity" />

              <div>
                {/* Header Row: Stars + Category Pill */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex gap-1 text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} fill="currentColor" />
                    ))}
                  </div>

                  <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200/70">
                    {t.badge}
                  </span>
                </div>

                {/* Quote symbol & text */}
                <p className="text-slate-700 text-base lg:text-[1.05rem] leading-relaxed mb-6 font-medium italic">
                  "{t.text}"
                </p>
              </div>

              {/* Author Footer */}
              <div className="pt-5 border-t border-slate-100">
                <div className="flex items-center gap-3.5 mb-3">
                  <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${t.avatarColor} text-white flex items-center justify-center font-extrabold text-sm shadow-md shrink-0`}>
                    {t.avatar}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 group-hover:text-[#00a7b5] transition-colors flex items-center gap-1.5">
                      {t.name}
                      <CheckCircle2 size={14} className="text-teal-500 fill-teal-50" />
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 leading-tight">{t.role}</p>
                    <p className="text-[11px] font-semibold text-slate-400 mt-0.5">{t.company}</p>
                  </div>
                </div>

                {/* Metric pill */}
                <div className="text-[11px] font-mono font-bold text-teal-700 bg-[#e6f7f8] border border-[#b2e9ec]/80 px-2.5 py-1 rounded-lg w-fit">
                  {t.metrics}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Social Proof Bar */}
        <div className="max-w-4xl mx-auto p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-around gap-4 text-center">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>4.9 / 5.0 Rating from 1,200+ Verified Reviews</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <ShieldCheck size={16} className="text-[#00a7b5]" />
            <span>100% Salary Transparency Guarantee</span>
          </div>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <Building size={16} className="text-indigo-500" />
            <span>Direct Hiring Teams &bull; No Recruiter Middlemen</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default TestimonialsSection;
