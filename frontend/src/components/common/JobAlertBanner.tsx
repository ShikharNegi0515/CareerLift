'use client';

import React, { useState } from 'react';
import { Bell, Sparkles, CheckCircle2, ArrowRight, X, Zap, Mail } from 'lucide-react';
import api from '@/api/client';

interface JobAlertBannerProps {
  variant?: 'inline' | 'strip' | 'card';
  defaultRole?: string;
  dismissible?: boolean;
}

export default function JobAlertBanner({
  variant = 'inline',
  defaultRole = '',
  dismissible = false,
}: JobAlertBannerProps) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'job_seeker' | 'employer'>('job_seeker');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await api.post('/newsletter/subscribe', { email, role });
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not subscribe. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    if (variant === 'strip') {
      return (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-5 py-4 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <p className="text-sm font-bold text-emerald-800">You're on the list!</p>
            <p className="text-xs text-emerald-700 mt-0.5">Top matching jobs will land in your inbox every morning at 9 AM.</p>
          </div>
        </div>
      );
    }
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="text-base font-black text-emerald-900">Job Alerts Activated!</h3>
        <p className="text-sm text-emerald-700 mt-1 max-w-xs mx-auto">
          Personalized job matches will arrive in your inbox every morning at 9 AM.
        </p>
      </div>
    );
  }

  /* ── STRIP variant (compact 1-line bar) ── */
  if (variant === 'strip') {
    return (
      <div className="relative bg-gradient-to-r from-[#00a7b5]/10 via-teal-50/80 to-cyan-50/80 border border-teal-200/60 rounded-2xl p-3 sm:px-5 sm:py-3.5 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pr-8 sm:pr-10">
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 text-teal-700 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-teal-600" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-extrabold text-slate-800">Get Daily Job Alerts</p>
              <p className="text-[11px] text-slate-500 hidden sm:block">Curated US tech roles delivered straight to your inbox.</p>
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex items-center gap-2 flex-1 max-w-md w-full">
            <div className="relative flex-1 min-w-0">
              <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email..."
                className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm border border-slate-200/90 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/20 focus:border-[#00a7b5] transition font-medium"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="shrink-0 px-4 py-2 bg-gradient-to-r from-[#00a7b5] to-[#008b97] hover:from-[#0096a3] hover:to-[#007b86] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs sm:text-sm transition flex items-center gap-1.5 shadow-sm shadow-teal-500/20 cursor-pointer"
            >
              {loading ? 'Subscribing...' : (
                <>
                  <Zap className="w-3.5 h-3.5" />
                  <span>Subscribe Free</span>
                </>
              )}
            </button>
          </form>
        </div>

        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-3.5 right-3.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {error && <p className="text-xs text-rose-600 font-medium mt-2">{error}</p>}
      </div>
    );
  }

  /* ── CARD variant (richer full card) ── */
  if (variant === 'card') {
    return (
      <div className="relative bg-gradient-to-br from-slate-900 via-[#00232a] to-slate-900 text-white rounded-3xl p-6 overflow-hidden shadow-xl shadow-slate-900/20">
        {/* Background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/20 blur-3xl rounded-full pointer-events-none" />

        {dismissible && (
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-500/20 border border-teal-500/30 text-teal-300 text-xs font-bold rounded-full mb-3">
            <Bell className="w-3 h-3" />
            <span>Daily Job Alerts</span>
          </div>
          <h3 className="text-base font-black text-white leading-tight">
            Never Miss a Perfect Match
          </h3>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Get verified {defaultRole || 'engineering'} roles curated for your skills every morning at 9 AM.
          </p>

          <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-2.5 text-sm bg-white/10 border border-white/20 text-white placeholder-slate-400 rounded-xl focus:outline-none focus:border-teal-400 transition"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-teal-500 hover:bg-teal-400 disabled:opacity-50 text-slate-950 font-black rounded-xl text-sm transition flex items-center justify-center gap-2"
            >
              {loading ? 'Activating...' : (
                <>
                  <Bell className="w-4 h-4" />
                  <span>Activate Free Alerts</span>
                </>
              )}
            </button>
          </form>
          {error && <p className="text-xs text-rose-400 font-medium mt-2">{error}</p>}
          <p className="text-[11px] text-slate-500 mt-3">No spam. Unsubscribe anytime.</p>
        </div>
      </div>
    );
  }

  /* ── INLINE variant (default — big section) ── */
  return (
    <div className="relative bg-gradient-to-br from-[#00a7b5]/10 via-teal-50/40 to-white border border-teal-200/60 rounded-3xl p-6 sm:p-8 overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-teal-400/10 blur-3xl rounded-full pointer-events-none" />

      {dismissible && (
        <button
          onClick={() => setDismissed(true)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-teal-200 text-teal-800 text-xs font-bold rounded-full mb-3">
              <Bell className="w-3.5 h-3.5 text-teal-600 animate-bounce" />
              <span>Free Daily Job Alerts</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Get verified roles in your inbox every morning
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 max-w-md">
              Join 12,000+ engineers receiving curated job matches with upfront salary data, delivered at 9 AM daily.
            </p>
            <div className="flex flex-wrap gap-3 mt-3 text-xs font-medium text-slate-600">
              {['No spam', 'Unsubscribe anytime', 'Salary transparent'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5 w-full sm:w-72 shrink-0">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="w-full px-4 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-teal-500 transition"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'job_seeker' | 'employer')}
              className="w-full px-4 py-2.5 text-sm border border-slate-200 bg-white rounded-xl focus:outline-none focus:border-teal-500 transition text-slate-700"
            >
              <option value="job_seeker">I'm looking for a job</option>
              <option value="employer">I'm hiring talent</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#00a7b5] hover:bg-[#00919e] disabled:opacity-50 text-white font-black rounded-xl text-sm transition shadow-md hover:shadow-teal-500/20 flex items-center justify-center gap-2"
            >
              {loading ? 'Subscribing...' : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Get Free Job Alerts</span>
                </>
              )}
            </button>
            {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}

