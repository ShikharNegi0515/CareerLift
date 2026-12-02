'use client';

import { useState, useEffect, useMemo } from 'react';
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
  Sparkles,
  Server,
  Database,
  ExternalLink,
  ChevronRight,
  UserCheck,
  Compass,
  Mail,
  Send,
  Bell,
  Cpu,
  Activity,
  ShieldCheck,
  RefreshCw,
  PieChart as PieIcon,
  BarChart3,
  CheckCircle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import api from '@/api/client';
import { formatDate } from '@/utils/date';

interface RecentUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  isEmailVerified: boolean;
  createdAt: string;
}

interface RecentJob {
  id: string;
  slug?: string;
  title: string;
  status: string;
  location?: string;
  createdAt: string;
  company?: {
    id: string;
    name: string;
    logo?: string;
    logoUrl?: string;
  };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Core Stats
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    totalJobs: 0,
    activeJobs: 0,
    totalApplications: 0,
    totalCompanies: 0,
  });

  const [allUsers, setAllUsers] = useState<RecentUser[]>([]);
  const [allJobs, setAllJobs] = useState<RecentJob[]>([]);
  const [inviteStats, setInviteStats] = useState({ total: 0, pending: 0, accepted: 0 });
  const [newsletterStats, setNewsletterStats] = useState({ totalSubscribers: 0, activeSubscribers: 0 });

  const loadAllData = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) setRefreshing(true);
      else setLoading(true);

      const [statsRes, usersRes, jobsRes, invitesRes, newsletterRes] = await Promise.allSettled([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
        api.get('/admin/recruiter-invites'),
        api.get('/newsletter/admin/stats'),
      ]);

      if (statsRes.status === 'fulfilled') setStatsData(statsRes.value.data);
      if (usersRes.status === 'fulfilled') {
        const uData = usersRes.value.data;
        setAllUsers(Array.isArray(uData) ? uData : (Array.isArray(uData?.users) ? uData.users : []));
      }
      if (jobsRes.status === 'fulfilled') {
        const jData = jobsRes.value.data;
        setAllJobs(Array.isArray(jData) ? jData : (Array.isArray(jData?.jobs) ? jData.jobs : []));
      }
      if (invitesRes.status === 'fulfilled') {
        const resData = invitesRes.value.data;
        const invitesList = Array.isArray(resData) ? resData : (Array.isArray(resData?.invites) ? resData.invites : []);
        const accepted = resData?.stats?.accepted ?? invitesList.filter((i: any) => i?.status === 'accepted').length;
        const pending = resData?.stats?.pending ?? invitesList.filter((i: any) => i?.status === 'pending').length;
        const total = resData?.stats?.total ?? invitesList.length;
        setInviteStats({ total, pending, accepted });
      }
      if (newsletterRes.status === 'fulfilled') {
        setNewsletterStats({
          totalSubscribers: newsletterRes.value.data?.totalSubscribers || 0,
          activeSubscribers: newsletterRes.value.data?.activeSubscribers || 0,
        });
      }
    } catch (err) {
      console.error('Failed to load admin stats', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Proportions
  const seekerCount = allUsers.filter((u) => u.role === 'job_seeker').length;
  const employerCount = allUsers.filter((u) => u.role === 'employer').length;
  const adminCount = allUsers.filter((u) => u.role === 'admin' || u.role === 'super_admin').length;
  const verifiedCount = allUsers.filter((u) => u.isEmailVerified).length;
  const totalUserCount = allUsers.length || 1;
  const verifiedPercent = Math.round((verifiedCount / totalUserCount) * 100) || 0;

  // Pie Chart Data: Role Distribution
  const roleChartData = useMemo(() => [
    { name: 'Job Seekers', value: seekerCount || 1, color: '#00a7b5' },
    { name: 'Employers', value: employerCount || 1, color: '#6366f1' },
    { name: 'Admins', value: adminCount || 1, color: '#f43f5e' },
  ], [seekerCount, employerCount, adminCount]);

  // Area Chart Data: Signups Over Time (Grouped by Date in consistent US Eastern timezone)
  const signupTrendData = useMemo(() => {
    const map = new Map<string, number>();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(d);
    });

    last7Days.forEach((dateStr) => map.set(dateStr, 0));

    allUsers.forEach((u) => {
      const dateStr = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' }).format(new Date(u.createdAt));
      if (map.has(dateStr)) {
        map.set(dateStr, (map.get(dateStr) || 0) + 1);
      }
    });

    // Provide a pleasant baseline if newly seeded
    return Array.from(map.entries()).map(([date, count]) => ({
      date,
      signups: count,
    }));
  }, [allUsers]);

  // Platform Entities Volume (Rich Metrics with icons, context & comparisons)
  const volumeData = useMemo(() => [
    {
      name: 'Users',
      count: statsData.totalUsers,
      published: seekerCount,
      secondary: employerCount,
      subtext: `${seekerCount} Candidates · ${employerCount} Employers`,
      fill: '#0ea5e9',
      lightBg: 'bg-sky-50 text-sky-600',
      rate: `${verifiedPercent}% Verified`,
    },
    {
      name: 'Active Jobs',
      count: statsData.activeJobs,
      subtext: `${statsData.activeJobs} Published of ${statsData.totalJobs} Total`,
      fill: '#10b981',
      lightBg: 'bg-emerald-50 text-emerald-600',
      rate: statsData.totalJobs > 0 ? `${Math.round((statsData.activeJobs / statsData.totalJobs) * 100)}% Open` : '100%',
    },
    {
      name: 'Applications',
      count: statsData.totalApplications,
      subtext: `${statsData.totalApplications} ATS Resumes Received`,
      fill: '#f59e0b',
      lightBg: 'bg-amber-50 text-amber-600',
      rate: 'Active Funnel',
    },
    {
      name: 'Companies',
      count: statsData.totalCompanies,
      subtext: `${statsData.totalCompanies} Verified Organizations`,
      fill: '#8b5cf6',
      lightBg: 'bg-purple-50 text-purple-600',
      rate: 'Hiring Partners',
    },
  ], [statsData, seekerCount, employerCount, verifiedPercent]);

  // Top Metric Cards
  const stats = [
    {
      label: 'TOTAL USERS',
      sublabel: `${seekerCount} Seekers · ${employerCount} Employers`,
      value: statsData.totalUsers,
      badge: `${verifiedPercent}% Verified`,
      icon: Users,
      iconBg: 'bg-blue-50 text-blue-600',
      borderHover: 'hover:border-blue-300',
    },
    {
      label: 'ACTIVE JOBS',
      sublabel: `${statsData.activeJobs} Published / ${statsData.totalJobs} Records`,
      value: statsData.activeJobs,
      badge: 'Live Published',
      icon: Briefcase,
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderHover: 'hover:border-emerald-300',
    },
    {
      label: 'APPLICATIONS',
      sublabel: 'Resume submissions in pipeline',
      value: statsData.totalApplications,
      badge: 'Active Funnel',
      icon: FileText,
      iconBg: 'bg-amber-50 text-amber-600',
      borderHover: 'hover:border-amber-300',
    },
    {
      label: 'COMPANIES',
      sublabel: `${statsData.totalCompanies} Registered Firms`,
      value: statsData.totalCompanies,
      badge: 'Partner Network',
      icon: Building2,
      iconBg: 'bg-purple-50 text-purple-600',
      borderHover: 'hover:border-purple-300',
    },
  ];

  return (
    <div className="space-y-7 pb-12 animate-fadeIn font-sans">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#00a7b5]/10 text-[#00a7b5]">
              <Sparkles size={13} />
              CareerLift Core Platform
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Operational
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-0.5">
            Welcome back, {user?.firstName || 'Admin'}. Real-time analytics, user growth trends & infrastructure monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadAllData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs disabled:opacity-60"
          >
            <RefreshCw size={14} className={refreshing ? 'animate-spin text-[#00a7b5]' : 'text-slate-500'} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
          <Link
            to="/admin/users"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-xs"
          >
            <Users size={15} />
            Users Console
          </Link>
          <Link
            to="/jobs"
            target="_blank"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#00a7b5] text-white text-xs font-bold hover:bg-[#00929e] transition-all shadow-xs"
          >
            <ExternalLink size={14} />
            View Live Site
          </Link>
        </div>
      </div>

      {/* ── TOP KPI EXECUTIVE STAT CARDS ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm transition-all duration-200 hover:shadow-md ${stat.borderHover} flex flex-col justify-between`}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-400">
                {stat.label}
              </span>
              <div className={`w-11 h-11 rounded-2xl ${stat.iconBg} flex items-center justify-center shrink-0 shadow-inner`}>
                <stat.icon size={20} />
              </div>
            </div>

            <div className="my-3">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {loading ? (
                  <span className="inline-block w-16 h-8 bg-slate-100 rounded-lg animate-pulse" />
                ) : (
                  stat.value.toLocaleString()
                )}
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                {stat.sublabel}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span className="inline-flex items-center gap-1 text-slate-600">
                <TrendingUp size={12} className="text-emerald-500" />
                {stat.badge}
              </span>
              <span className="text-[#00a7b5]">Live Synced</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── CHARTS ROW: USER GROWTH TREND (AREA) + ROLE COMPOSITION (DONUT) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Growth Trend Area Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2">
            <div>
              <h2 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Activity size={18} className="text-[#00a7b5]" />
                User Signups Trend
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                New accounts created over the last 7 days.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-100">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00a7b5]" />
                Daily Trajectory
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signupTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSignups" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00a7b5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00a7b5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-xl border border-slate-800">
                          <p className="text-slate-400 text-[10px] uppercase font-mono">{label}</p>
                          <p className="text-sm font-black text-[#00a7b5] mt-0.5">
                            {payload[0].value} New Signups
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="signups"
                  stroke="#00a7b5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSignups)"
                  dot={{ r: 4, fill: '#00a7b5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#00a7b5' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* User Role Distribution (Donut Pie Chart) (1 col) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="pb-2">
            <h2 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
              <PieIcon size={18} className="text-[#00a7b5]" />
              Role Distribution
            </h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Breakdown by registered persona.
            </p>
          </div>

          <div className="h-48 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {roleChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0];
                      return (
                        <div className="bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg">
                          <span style={{ color: data.payload.color }}>{data.name}</span>: {data.value}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label inside Donut */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-900">{statsData.totalUsers}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total</span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            {roleChartData.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-semibold text-slate-700">{item.name}</span>
                </div>
                <span className="font-black text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── BAR CHART ROW: PLATFORM DATA VOLUME & OUTREACH METRICS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Platform Volume Bar Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#00a7b5] flex items-center justify-center">
                  <BarChart3 size={17} />
                </div>
                <h2 className="text-base font-black text-slate-900 tracking-tight">
                  Platform Entities & Database Volume
                </h2>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Real-time record breakdown synchronized directly from PostgreSQL.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                <Database size={12} className="text-[#00a7b5]" />
                Live Database Records
              </span>
            </div>
          </div>

          {/* Contextual Metric Pill Cards on Top of the Chart */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {volumeData.map((v) => (
              <div key={v.name} className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-100/90">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                  <span>{v.name}</span>
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: v.fill }} />
                </div>
                <div className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
                  {v.count.toLocaleString()}
                </div>
                <div className="text-[10px] font-semibold text-slate-500 truncate mt-0.5">
                  {v.rate}
                </div>
              </div>
            ))}
          </div>

          {/* Bar Chart Visualization */}
          <div className="h-64 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData} margin={{ top: 20, right: 15, left: -15, bottom: 5 }} barGap={8}>
                <defs>
                  <linearGradient id="barGradUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#0284c7" />
                  </linearGradient>
                  <linearGradient id="barGradJobs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="barGradApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#d97706" />
                  </linearGradient>
                  <linearGradient id="barGradComps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a78bfa" />
                    <stop offset="100%" stopColor="#7c3aed" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: '#475569', fontWeight: 700 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(241, 245, 249, 0.45)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="bg-slate-900 text-white px-4 py-3 rounded-2xl text-xs font-bold shadow-2xl border border-slate-800">
                          <div className="flex items-center gap-1.5 text-slate-400 text-[10px] uppercase font-mono tracking-wider">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.fill }} />
                            <span>{item.name}</span>
                          </div>
                          <div className="text-xl font-black text-white mt-1">
                            {item.count} <span className="text-xs font-medium text-slate-400">Total</span>
                          </div>
                          <p className="text-[11px] text-slate-300 font-normal mt-0.5 border-t border-slate-800 pt-1.5">
                            {item.subtext}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="count"
                  radius={[12, 12, 0, 0]}
                  maxBarSize={56}
                >
                  {volumeData.map((entry, index) => {
                    const gradIds = ['url(#barGradUsers)', 'url(#barGradJobs)', 'url(#barGradApps)', 'url(#barGradComps)'];
                    return <Cell key={`cell-${index}`} fill={gradIds[index % gradIds.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions & Navigation Hub (1 col) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div>
            <div className="pb-3 border-b border-slate-100 mb-4">
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Admin Shortcuts
              </h2>
              <p className="text-xs font-medium text-slate-500 mt-0.5">
                Quick jump to console workspaces.
              </p>
            </div>

            <div className="space-y-2.5">
              {[
                { title: 'User Management', desc: 'Directory, roles & export', href: '/admin/users', icon: Users, color: 'text-blue-600 bg-blue-50' },
                { title: 'Job Listings', desc: 'Moderation & statuses', href: '/admin/jobs', icon: Briefcase, color: 'text-emerald-600 bg-emerald-50' },
                { title: 'Recruiter Invites', desc: `${inviteStats.total} total dispatched`, href: '/admin/recruiter-invites', icon: Send, color: 'text-indigo-600 bg-indigo-50' },
                { title: 'Newsletter & Alerts', desc: `${newsletterStats.totalSubscribers} subscribers`, href: '/admin/newsletter', icon: Mail, color: 'text-rose-600 bg-rose-50' },
                { title: 'Companies Directory', desc: 'Entities & verification', href: '/admin/companies', icon: Building2, color: 'text-purple-600 bg-purple-50' },
              ].map((item, i) => {
                const IconComponent = item.icon;
                return (
                  <Link
                    key={i}
                    to={item.href}
                    className="group flex items-center justify-between p-3 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl ${item.color} flex items-center justify-center shrink-0`}>
                        <IconComponent size={16} />
                      </div>
                      <div>
                        <span className="text-xs font-black text-slate-900 group-hover:text-[#00a7b5] transition-colors block">
                          {item.title}
                        </span>
                        <span className="text-[10px] text-slate-500 font-medium">
                          {item.desc}
                        </span>
                      </div>
                    </div>
                    <ChevronRight size={14} className="text-slate-400 group-hover:text-[#00a7b5] group-hover:translate-x-0.5 transition-all" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── RECENT PLATFORM ACTIVITY: RECENT USERS & RECENT JOBS ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Registrations Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <UserCheck size={16} />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#121224] tracking-tight">
                  Recent User Registrations
                </h3>
                <p className="text-xs text-[#474d6a]">
                  Latest signups on CareerLift
                </p>
              </div>
            </div>
            <Link
              to="/admin/users"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100/80 px-3 py-1.5 rounded-full transition-colors flex items-center gap-0.5 shrink-0"
            >
              View Directory <ChevronRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 mt-2">
            {allUsers.slice(0, 5).map((u) => {
              const firstInitial = (u.firstName || '').replace(/[^a-zA-Z]/g, '')[0] || '';
              const cleanLast = (u.lastName || '').replace(/\(.*?\)/g, '').replace(/[^a-zA-Z]/g, '');
              const lastInitial = cleanLast[0] || '';
              const initials = (firstInitial + lastInitial).toUpperCase() || 'U';
              const avatarColors =
                u.role === 'employer'
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                  : u.role === 'admin' || u.role === 'super_admin'
                  ? 'bg-rose-50 text-rose-700 border-rose-100'
                  : 'bg-teal-50 text-teal-700 border-teal-100';

              return (
                <Link
                  key={u.id}
                  to="/admin/users"
                  className="group flex items-center justify-between py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50/90 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl border font-bold text-xs flex items-center justify-center shrink-0 ${avatarColors}`}>
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-[#121224] group-hover:text-teal-700 transition-colors truncate">
                          {u.firstName} {u.lastName}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide shrink-0 ${
                          u.role === 'employer'
                            ? 'bg-indigo-50 text-indigo-700'
                            : u.role === 'admin' || u.role === 'super_admin'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-teal-50 text-teal-700'
                        }`}>
                          {u.role.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-[#474d6a] truncate mt-0.5">{u.email}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-3">
                    <span className="text-[11px] text-slate-400 font-medium block">
                      {formatDate(u.createdAt)}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5 ${
                      u.isEmailVerified ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${u.isEmailVerified ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {u.isEmailVerified ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                </Link>
              );
            })}

            {allUsers.length === 0 && !loading && (
              <p className="text-xs text-slate-400 text-center py-8">No user registrations recorded yet.</p>
            )}
          </div>
        </div>

        {/* Recent Job Postings Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.04)] p-6 flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                <Briefcase size={16} />
              </div>
              <div>
                <h3 className="text-[15px] font-bold text-[#121224] tracking-tight">
                  Recent Job Postings
                </h3>
                <p className="text-xs text-[#474d6a]">
                  Latest job listings submitted
                </p>
              </div>
            </div>
            <Link
              to="/admin/jobs"
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100/80 px-3 py-1.5 rounded-full transition-colors flex items-center gap-0.5 shrink-0"
            >
              Manage Listings <ChevronRight size={13} />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 mt-2">
            {allJobs.slice(0, 5).map((job) => {
              const companyName = job.company?.name || 'Independent Employer';
              const companyLogo = job.company?.logo || job.company?.logoUrl;
              const companyInitial = companyName.trim().charAt(0).toUpperCase() || 'C';

              return (
                <Link
                  key={job.id}
                  to={`/jobs/${job.slug || job.id}`}
                  className="group flex items-center justify-between py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50/90 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0 overflow-hidden p-1">
                      {companyLogo ? (
                        <img
                          src={companyLogo}
                          alt={companyName}
                          className="w-full h-full object-contain rounded-lg"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        companyInitial
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[13px] font-bold text-[#121224] group-hover:text-teal-700 transition-colors truncate block">
                        {job.title}
                      </span>
                      <p className="text-xs text-[#474d6a] truncate mt-0.5">
                        {companyName} · {job.location || 'Remote'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-3">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      job.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${job.status === 'published' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {job.status === 'published' ? 'Active' : job.status}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium block mt-1">
                      {formatDate(job.createdAt)}
                    </span>
                  </div>
                </Link>
              );
            })}

            {allJobs.length === 0 && !loading && (
              <p className="text-xs text-slate-400 text-center py-8">No job postings recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
