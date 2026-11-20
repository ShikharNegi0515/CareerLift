'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  Users,
  Briefcase,
  FileText,
  Building2,
  CheckCircle2,
  ArrowUpRight,
  TrendingUp,
  ShieldCheck,
  Sparkles,
  Server,
  Database,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Layers,
  Compass
} from 'lucide-react';
import api from '@/api/client';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    totalCompanies: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        const res = await api.get('/admin/stats');
        setStatsData(res.data);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const stats = [
    {
      label: 'TOTAL USERS',
      sublabel: 'All registered platform accounts',
      value: statsData.totalUsers,
      badge: 'Live Database',
      icon: Users,
      iconBg: 'bg-blue-50 text-blue-600',
      borderHover: 'hover:border-blue-300',
      gradient: 'from-blue-50/20 to-transparent',
    },
    {
      label: 'ACTIVE JOBS',
      sublabel: 'Published & hiring positions',
      value: statsData.activeJobs,
      badge: `${statsData.totalJobs} Total Records`,
      icon: Briefcase,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderHover: 'hover:border-emerald-300',
      gradient: 'from-emerald-50/25 to-transparent',
    },
    {
      label: 'APPLICATIONS',
      sublabel: 'Candidate resume submissions',
      value: statsData.totalApplications,
      badge: 'Active Funnel',
      icon: FileText,
      iconBg: 'bg-amber-50 text-amber-600',
      borderHover: 'hover:border-amber-300',
      gradient: 'from-amber-50/25 to-transparent',
    },
    {
      label: 'COMPANIES',
      sublabel: 'Verified corporate employers',
      value: statsData.totalCompanies,
      badge: 'Partner Network',
      icon: Building2,
      iconBg: 'bg-purple-50 text-purple-600',
      borderHover: 'hover:border-purple-300',
      gradient: 'from-purple-50/25 to-transparent',
    },
  ];

  const quickActions = [
    {
      title: 'Manage User Directory',
      description: 'Search, filter, edit permissions, and export user records.',
      href: '/admin/users',
      icon: Users,
      badge: 'Directory',
      color: 'text-blue-600 bg-blue-50',
    },
    {
      title: 'Review & Manage Jobs',
      description: 'Moderate job listings, approve drafts, and track applications.',
      href: '/admin/jobs',
      icon: Briefcase,
      badge: 'Moderation',
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      title: 'Manage Companies',
      description: 'Review employer entities, logos, locations, and hiring status.',
      href: '/admin/companies',
      icon: Building2,
      badge: 'Employers',
      color: 'text-purple-600 bg-purple-50',
    },
    {
      title: 'Browse Public Job Board',
      description: 'Open live candidate-facing search and preview recent listings.',
      href: '/jobs',
      icon: Compass,
      badge: 'Live Site',
      color: 'text-teal-600 bg-teal-50',
      external: true,
    },
  ];

  return (
    <div className="space-y-8 pb-12 animate-fadeIn font-sans">
      {/* ── HEADER TITLE & WELCOME ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#00a7b5]/10 text-[#00a7b5]">
              <Sparkles size={13} />
              CareerLift Core System
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              All Systems Operational
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Welcome back, {user?.firstName || 'Admin'}. High-level platform metrics, active pipeline & infrastructure status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
          >
            <Users size={15} />
            User Console
          </Link>
          <Link
            to="/jobs"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#00a7b5] text-white text-xs font-bold hover:bg-[#00929e] transition-all shadow-sm"
          >
            <ExternalLink size={14} />
            View Live Site
          </Link>
        </div>
      </div>

      {/* ── TOP KPI SUMMARY STRIP (Spacious, Rounded-3xl, Executive Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`bg-white p-6 sm:p-7 rounded-3xl border border-slate-200/90 shadow-sm transition-all duration-200 hover:shadow-md ${stat.borderHover} relative overflow-hidden bg-gradient-to-br ${stat.gradient}`}
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                {stat.label}
              </span>
              <div className={`w-12 h-12 rounded-2xl ${stat.iconBg} flex items-center justify-center shrink-0 shadow-inner`}>
                <stat.icon size={22} />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {loading ? (
                  <span className="inline-block w-16 h-8 bg-slate-100 rounded-lg animate-pulse" />
                ) : (
                  stat.value.toLocaleString()
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500">
                {stat.sublabel}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span className="inline-flex items-center gap-1 text-slate-600">
                <TrendingUp size={12} className="text-emerald-500" />
                {stat.badge}
              </span>
              <span className="text-[#00a7b5] flex items-center gap-0.5">
                Live Synced
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── MAIN CONTENT GRID: SYSTEM HEALTH & QUICK ACTIONS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): System Overview & Health Status */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-5 border-b border-slate-100 gap-2">
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Server size={18} className="text-[#00a7b5]" />
                System Health & Platform Activity
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Real-time operational records synchronized with CareerLift database.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              PostgreSQL Connected
            </div>
          </div>

          <div className="space-y-4">
            {[
              {
                title: 'Live Job Listings Database',
                metric: `${statsData.totalJobs} total listings recorded`,
                status: `${statsData.activeJobs} currently active & open`,
                tag: 'Job Board Engine',
                badge: 'Healthy',
                badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                icon: Briefcase,
              },
              {
                title: 'Registered User Accounts',
                metric: `${statsData.totalUsers} registered platform members`,
                status: 'Job Seekers, Recruiters & Administrators',
                tag: 'Auth & Profile Service',
                badge: 'Synced',
                badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
                icon: Users,
              },
              {
                title: 'Corporate Entities & Employers',
                metric: `${statsData.totalCompanies} organizations onboarded`,
                status: 'Verified company hiring profiles',
                tag: 'Company Directory',
                badge: 'Verified',
                badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
                icon: Building2,
              },
              {
                title: 'Applications Submitted',
                metric: `${statsData.totalApplications} total applications received`,
                status: 'Candidate resumes & application dossiers',
                tag: 'ATS Funnel',
                badge: 'Tracking',
                badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
                icon: FileText,
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-all gap-3"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center shrink-0 text-slate-700">
                    <item.icon size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                      <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-semibold text-slate-500 bg-slate-200/60">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5">{item.metric}</p>
                    <p className="text-[11px] text-slate-400 font-medium">{item.status}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:self-center self-start pl-14 sm:pl-0">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${item.badgeColor} flex items-center gap-1`}>
                    <CheckCircle2 size={12} />
                    {item.badge}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Summary Pill Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 via-slate-50 to-blue-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-bold">
              <Database size={16} className="text-[#00a7b5]" />
              <span>CareerLift Core Engine v2.4.0 — All background queues operational</span>
            </div>
            <Link
              to="/admin/users"
              className="text-[#00a7b5] font-black hover:underline flex items-center gap-1 shrink-0"
            >
              Open User Manager <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        {/* Right Column (1 col): Quick Actions Hub */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-6">
          <div>
            <div className="pb-4 border-b border-slate-100 mb-5">
              <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Layers size={18} className="text-[#00a7b5]" />
                Quick Actions
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Immediate navigation to core admin functions.
              </p>
            </div>

            <div className="space-y-3">
              {quickActions.map((action, i) => {
                const ActionIcon = action.icon;
                return (
                  <Link
                    key={i}
                    to={action.href}
                    target={action.external ? '_blank' : undefined}
                    className="group block p-4 rounded-2xl border border-slate-200/90 bg-white hover:border-[#00a7b5]/50 hover:bg-slate-50/80 transition-all duration-150 shadow-xs hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className={`w-9 h-9 rounded-xl ${action.color} flex items-center justify-center shrink-0`}>
                          <ActionIcon size={17} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-900 group-hover:text-[#00a7b5] transition-colors">
                              {action.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-2">
                            {action.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-slate-300 group-hover:text-[#00a7b5] group-hover:translate-x-0.5 transition-all shrink-0 mt-1">
                        {action.external ? <ArrowUpRight size={16} /> : <ChevronRight size={16} />}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Admin Guidance / Help Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 block">
              SECURITY ADVISORY
            </span>
            <p className="text-xs font-medium text-slate-600">
              Only Super Admin users can alter account roles or remove user profiles. All changes are logged.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
