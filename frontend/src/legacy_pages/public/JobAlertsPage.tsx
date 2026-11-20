'use client';

import { Bell, Zap, Mail, Clock, CheckCircle, Shield, TrendingUp, Sparkles } from 'lucide-react';
import JobAlertBanner from '@/components/common/JobAlertBanner';
import { Link } from 'react-router-dom';

const HOW_IT_WORKS = [
  {
    icon: <Bell className="w-6 h-6 text-teal-600" />,
    step: '01',
    title: 'Subscribe in 10 Seconds',
    desc: 'Enter your email and target role. No account required. No credit card. Just your inbox.',
  },
  {
    icon: <Zap className="w-6 h-6 text-teal-600" />,
    step: '02',
    title: 'AI Matches Your Profile',
    desc: 'Our engine scans thousands of verified US tech jobs daily and ranks the best matches for your skills and seniority.',
  },
  {
    icon: <Mail className="w-6 h-6 text-teal-600" />,
    step: '03',
    title: 'Get Your 9AM Digest',
    desc: 'Every morning at 9AM, receive a curated digest of top matching roles — with salaries, company info, and 1-click apply.',
  },
];

const TRUST_SIGNALS = [
  { icon: <Shield className="w-5 h-5 text-teal-600" />, label: 'No Spam, Ever', desc: 'Unsubscribe with one click, any time.' },
  { icon: <Clock className="w-5 h-5 text-teal-600" />, label: 'Daily at 9AM', desc: 'Fresh jobs every morning before you start work.' },
  { icon: <CheckCircle className="w-5 h-5 text-teal-600" />, label: 'Verified Listings Only', desc: 'Every job is verified — no ghost postings.' },
  { icon: <TrendingUp className="w-5 h-5 text-teal-600" />, label: '50K+ Subscribers', desc: 'Thousands of engineers land interviews via alerts.' },
];

export default function JobAlertsPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#0d2a2e] to-[#003d44] py-20 px-4">
        {/* Decorative blobs */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #00b4d8, transparent)' }} />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full opacity-10 blur-3xl" style={{ background: 'radial-gradient(circle, #10b981, transparent)' }} />

        <div className="container max-w-3xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            Free • No Account Needed
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-5">
            Get the Right Jobs<br />
            <span className="text-teal-400">In Your Inbox Every Morning</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-xl mx-auto leading-relaxed mb-8">
            Subscribe once. Receive a personalized digest of verified US tech jobs matched to your role — every day at 9AM.
          </p>

          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-6 text-center mb-10">
            {[
              { val: '50K+', label: 'Active Subscribers' },
              { val: '9AM', label: 'Daily Delivery' },
              { val: '100%', label: 'Free Forever' },
            ].map((s) => (
              <div key={s.label}>
                <div className="text-2xl font-extrabold text-teal-400">{s.val}</div>
                <div className="text-slate-400 text-xs font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscribe form */}
      <section className="py-14 px-4 bg-slate-50">
        <div className="container max-w-2xl mx-auto">
          <JobAlertBanner variant="inline" />
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-white">
        <div className="container max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              How It Works
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900">From Subscribe to Interview in 3 Steps</h2>
            <p className="text-slate-500 text-sm mt-2 max-w-lg mx-auto">Our AI handles the job hunting — you focus on preparing.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="relative bg-white border border-slate-200 rounded-2xl p-7 shadow-sm hover:shadow-md transition-shadow">
                <div className="absolute top-5 right-5 text-5xl font-black text-slate-100 select-none">{item.step}</div>
                <div className="w-11 h-11 rounded-xl bg-teal-50 flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust signals */}
      <section className="py-14 px-4 bg-gradient-to-br from-slate-50 to-teal-50/40">
        <div className="container max-w-5xl mx-auto">
          <h2 className="text-center text-xl font-extrabold text-slate-900 mb-10">Why 50,000+ Engineers Trust CareerLift Alerts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TRUST_SIGNALS.map((t) => (
              <div key={t.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col gap-2">
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center">
                  {t.icon}
                </div>
                <div className="font-bold text-slate-900 text-sm">{t.label}</div>
                <div className="text-slate-500 text-xs leading-relaxed">{t.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-14 px-4 bg-white border-t border-slate-100">
        <div className="container max-w-2xl mx-auto text-center">
          <h2 className="text-xl font-extrabold text-slate-900 mb-3">Also Explore Our Other Free Tools</h2>
          <p className="text-slate-500 text-sm mb-7">Get more from CareerLift — all free, no sign-up required.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/resume-analyzer" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 transition-colors shadow-sm">
              <Zap className="w-4 h-4" />
              Free ATS Resume Checker
            </Link>
            <Link to="/jobs" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-slate-100 text-slate-700 text-sm font-bold hover:bg-slate-200 transition-colors">
              Browse All Jobs →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

