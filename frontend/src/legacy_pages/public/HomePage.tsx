'use client';

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { UserRole } from '@/types';
import api from '../../api/client';
import {
  Search, MapPin, Briefcase, ChevronRight, Monitor, HeartPulse,
  GraduationCap, TrendingUp, Building2, Cpu, Palette, ShieldCheck,
  Users, Star, ArrowRight, CheckCircle, Zap, PlusCircle, Clock,
  Code, Megaphone, DollarSign, Building, Headphones, Wrench,
  Compass, ShoppingCart, Laptop
} from 'lucide-react';
import GlobalPresenceSection from '@/components/home/GlobalPresenceSection';
import MissionShowcaseSection from '@/components/home/MissionShowcaseSection';
import JobSeekerShowcaseSection from '@/components/home/JobSeekerShowcaseSection';
import EmployerShowcaseSection from '@/components/home/EmployerShowcaseSection';
import SocialProofAndStatsSection from '@/components/home/SocialProofAndStatsSection';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import ParticleBackground from '@/components/common/ParticleBackground';
import SeoHead from '@/components/common/SeoHead';
import { buildWebsiteAndOrgSchema, buildFaqSchema } from '@/utils/seoSchema';

// ─── Categories (Referencing Pagaar India & Tailored for US Market) ───────────

const categories = [
  { icon: Code, label: 'Software & Cloud', query: 'Software', count: 1840 },
  { icon: Cpu, label: 'AI & Data Science', query: 'AI', count: 1250 },
  { icon: Palette, label: 'Product & Design', query: 'Design', count: 740 },
  { icon: TrendingUp, label: 'Sales & BD', query: 'Sales', count: 920 },
  { icon: Megaphone, label: 'Digital Marketing', query: 'Marketing', count: 680 },
  { icon: DollarSign, label: 'Finance & FinTech', query: 'Finance', count: 810 },
  { icon: Building, label: 'Banking & Advisory', query: 'Banking', count: 540 },
  { icon: HeartPulse, label: 'Healthcare & Biotech', query: 'Healthcare', count: 960 },
  { icon: Headphones, label: 'Customer Success', query: 'Customer Support', count: 620 },
  { icon: Users, label: 'HR & Talent Acquisition', query: 'Human Resources', count: 480 },
  { icon: Wrench, label: 'Hardware & Systems', query: 'Hardware', count: 410 },
  { icon: Compass, label: 'Civil & Architecture', query: 'Civil', count: 320 },
  { icon: ShoppingCart, label: 'E-Commerce & Retail', query: 'E-commerce', count: 590 },
  { icon: GraduationCap, label: 'Education & EdTech', query: 'Education', count: 430 },
  { icon: ShieldCheck, label: 'Legal & Compliance', query: 'Legal', count: 290 },
  { icon: Laptop, label: 'Remote (All States)', query: 'Remote', count: 2180 },
];



const testimonials = [
  {
    id: 1, name: 'David K.', role: 'Senior Staff Engineer at Datadog (Remote, Austin)',
    text: 'CareerLift bypassed the entire third-party recruiter black hole. I applied directly to the hiring manager on Tuesday, had my system design loop Friday, and signed my offer in 10 days.',
    avatar: 'DK',
  },
  {
    id: 2, name: 'Elena Rostova', role: 'Staff Product Designer at Figma (San Francisco)',
    text: 'Pay transparency was 100% accurate. The base, RSUs, and 401(k) details listed on the CareerLift posting were identical to the final offer letter. Best job search experience in US tech.',
    avatar: 'ER',
  },
  {
    id: 3, name: 'Marcus Sterling', role: 'Co-founder & CTO at TraceAI (YC W24)',
    text: 'As a fast-growing seed-stage team, we hired two Senior Go/Kubernetes engineers within 2 weeks. The candidate quality is noticeably higher than LinkedIn or Indeed.',
    avatar: 'MS',
  },
];


// ─── Component ────────────────────────────────────────────────────────────────

import { formatTimeAgo, formatUSTime } from '@/utils/date';

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [featuredJobs, setFeaturedJobs] = useState<any[]>([]);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [experienceText, setExperienceText] = useState('');

  const postJobPath = !isAuthenticated ? '/register' : user?.role === UserRole.EMPLOYER ? '/employer/jobs/new' : '/dashboard';

  useEffect(() => {
    api.get('/jobs')
      .then(res => {
        // Sort strictly by createdAt descending so the latest posted jobs appear first
        const sorted = (res.data || []).slice().sort((a: any, b: any) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        setFeaturedJobs(sorted.slice(0, 10));
      })
      .catch(console.error);
  }, []);

  const homeSeoSchema = [
    ...buildWebsiteAndOrgSchema(),
    buildFaqSchema([
      {
        question: 'What is CareerLift?',
        answer: 'CareerLift is a modern US job marketplace connecting tech engineers, AI practitioners, and product specialists directly with verified hiring teams without recruiter middlemen.',
      },
      {
        question: 'Are salary ranges transparent on CareerLift?',
        answer: 'Yes, CareerLift enforces pay transparency across all full-time, contract, and remote positions in compliance with US state salary disclosure regulations.',
      },
      {
        question: 'How does CareerLift use AI matching?',
        answer: 'CareerLift utilizes an intelligent scoring engine that matches candidate technical skills, compensation expectations, and work mode preferences directly against hiring requirements.',
      },
    ]),
  ];

  return (
    <>
      <SeoHead
        title="CareerLift - Verified US Tech Jobs & Salary Marketplace"
        description="Connect directly with hiring managers at venture-backed startups and US public tech enterprises with 100% pay transparency, AI career match, and ATS optimization."
        canonicalPath="/"
        schema={homeSeoSchema}
        schemaId="home-seo-schema"
      />
      {/* ── US TECH HERO SECTION ─────────────────────────────────────────── */}
      <section className="hero-section">
        {/* Interactive Constellation Particle Canvas from Portfolio */}
        <ParticleBackground
          particleColor="0, 225, 240"
          lineColor="56, 189, 248"
          particleCount={65}
        />
        <div className="container hero-content py-10 sm:py-16 lg:py-24 animate-fadeInUp">
          {/* US Tech Kicker badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-4 sm:mb-6 text-xs font-bold uppercase tracking-wider backdrop-blur-md"
            style={{ background: 'rgba(15, 23, 42, 0.65)', border: '1px solid rgba(56, 189, 248, 0.35)', color: '#38bdf8' }}>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Top Tier US Engineering &amp; AI Opportunities</span>
            <span className="text-slate-400 font-normal">|</span>
            <span className="text-amber-300 font-mono text-[11px]">$130k+ Avg Base</span>
          </div>

          {/* Main headline */}
          <h1 className="hero-title">
            The Verified Job Marketplace<br />
            <span style={{ background: 'linear-gradient(135deg, #ffffff 10%, #38bdf8 65%, #818cf8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              Built for US Tech Talent
            </span>
          </h1>

          {/* Subtitle with US compliance and direct access note */}
          <p className="hero-subtitle">
            Skip recruiter spam and agency gates. Connect directly with hiring managers at venture-backed startups and US public tech enterprises with 100% pay transparency.
          </p>

          {/* Search bar — clean white on hero */}
          <div className="search-bar mt-8">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const params = new URLSearchParams();
                if (keyword) params.set('keyword', keyword);
                if (location) params.set('location', location);
                if (experienceText) params.set('experienceText', experienceText);
                window.location.href = `/jobs?${params.toString()}`;
              }}
              className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center"
            >
              <div className="relative">
                <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="search-input"
                  placeholder="Role, tech stack, or skill..."
                  style={{ paddingLeft: 40 }}
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <div className="relative">
                <MapPin size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="search-input"
                  placeholder="San Francisco, NYC, or Remote..."
                  style={{ paddingLeft: 40 }}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="relative">
                <Briefcase size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  className="search-input"
                  placeholder="Level (e.g. Senior, Staff)..."
                  style={{ paddingLeft: 40 }}
                  value={experienceText}
                  onChange={(e) => setExperienceText(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg w-full font-bold" style={{ background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)', border: 'none', boxShadow: '0 4px 20px rgba(2, 132, 199, 0.45)' }}>
                <Search size={17} /> Search US Jobs
              </button>
            </form>

            {/* US Tech Market Quick Pills */}
            <div className="flex items-center gap-2 mt-4 px-1 flex-wrap">
              <span className="text-xs text-slate-300 font-bold uppercase tracking-wider">Quick Filters:</span>
              {[
                { label: '🇺🇸 Remote (US Only)', query: 'Remote' },
                { label: '💼 H-1B Sponsor', query: 'H1B' },
                { label: '🚀 YC & Seed-Series B', query: 'Startup' },
                { label: '💰 $150k+ Base', query: 'Senior' },
                { label: '📍 SF Bay Area', query: 'San Francisco' },
                { label: '📍 New York, NY', query: 'New York' },
              ].map((pill) => (
                <Link
                  key={pill.label}
                  to={`/jobs?keyword=${encodeURIComponent(pill.query)}`}
                  className="text-xs px-3 py-1 rounded-full text-slate-100 hover:text-white bg-slate-900/60 hover:bg-slate-800 transition-all border border-slate-700/80 font-medium backdrop-blur-sm shadow-xs"
                >
                  {pill.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Role-Specific Action Bar */}
          {isAuthenticated && user?.role === UserRole.EMPLOYER ? (
            <div className="mt-8 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-900/80 border border-slate-700/80 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-cyan-300 flex items-center justify-center font-bold shrink-0">
                  <Briefcase size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm">Hiring US Engineers &amp; Product Talent?</h3>
                  <p className="text-xs text-slate-300">Target verified US talent with automated Greenhouse &amp; Lever ATS sync.</p>
                </div>
              </div>
              <Link to="/employer/jobs/new" className="btn btn-primary btn-sm flex items-center gap-2 whitespace-nowrap shadow-sm">
                <PlusCircle size={15} /> Post Position Free
              </Link>
            </div>
          ) : !isAuthenticated ? (
            <div className="mt-7 flex items-center gap-3 text-sm">
              <span className="text-slate-300">Hiring in the US?</span>
              <Link
                to="/register?role=employer"
                className="font-bold text-cyan-300 hover:text-white flex items-center gap-1 transition-colors"
              >
                Post a job free with Pay Transparency <ChevronRight size={14} />
              </Link>
            </div>
          ) : null}

          {/* US Trust & Compliance Strip */}
          <div className="flex items-center gap-6 mt-9 flex-wrap pt-4 border-t border-white/10">
            {[
              { icon: ShieldCheck, text: 'Pay Transparency Compliant (CA/NY/WA)' },
              { icon: CheckCircle, text: 'Direct to Hiring Teams (Zero Agency Ghosting)' },
              { icon: Users, text: '50k+ Verified US Tech Workers' },
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Icon size={15} className="text-emerald-400" /> {text}
              </span>
            ))}
          </div>
        </div>
      </section>
      {/* ── Section 1: Wellfound-Inspired Top Companies & Social Proof Section ─── */}
      <SocialProofAndStatsSection />

      {/* ── Global Presence & Chapters 3D Tilt Section (Nixtio Showcase Style) ─── */}
      <GlobalPresenceSection />

      {/* ── Nixtio Mission & Values Scroll-Driven Text Darkening Section ─── */}
      <MissionShowcaseSection />

      {/* ── Section 2: Split Showcase - "How CareerLift Works for Job Seekers" (Nixtio Scroll Text Scrub Style) ─── */}
      <JobSeekerShowcaseSection />

      {/* ── Section 3: Featured Job Board (Jira-inspired Ticket Cards) ─────────────── */}
      <section className="py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-bold uppercase tracking-wider mb-2">
                Curated Opportunities
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                Featured Verified Openings
              </h2>
              <p className="text-sm text-slate-600 mt-2">
                Hand-picked high-growth opportunities with salary transparency and verified employer badges.
              </p>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-sm font-semibold self-start md:self-auto">
              Browse All Openings <ChevronRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {featuredJobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="group relative bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs hover:border-[#00a7b5]/60 hover:shadow-[0_12px_30px_-6px_rgba(0,167,181,0.15)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                {/* Subtle spotlight glow on card hover */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#00a7b5]/[0.03] via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                        US-{job.id?.slice(0, 4).toUpperCase() || 'LIVE'}
                      </span>
                      <span
                        className="text-[10px] font-medium text-slate-500 flex items-center gap-1"
                        title={job.createdAt ? `Posted on ${formatUSTime(job.createdAt)} (US Pacific Time)` : ''}
                      >
                        <Clock size={11} className="text-slate-400" />
                        <span>{formatTimeAgo(job.createdAt)}</span>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {job.workMode ? job.workMode.replace(/_/g, ' ') : 'Remote'}
                    </span>
                  </div>

                  <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-[#008b97] transition-colors line-clamp-2 mb-1.5 leading-snug">
                    {job.title}
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1.5 mb-3 truncate">
                    <Building2 size={13} className="text-slate-400 shrink-0" />
                    <span className="truncate">{typeof job.company === 'object' ? job.company?.name : (job.company || 'Enterprise Partner')}</span>
                  </p>

                  {/* US Compensation & Equity Strip with enhanced visual hierarchy */}
                  <div className="bg-slate-50/90 rounded-xl p-2.5 border border-slate-200/60 mb-3 group-hover:border-[#00a7b5]/30 group-hover:bg-[#e6f7f8]/20 transition-colors">
                    <div className="flex items-center justify-between text-xs gap-1">
                      <span className="font-mono font-black text-slate-900 text-[13px] tracking-tight">
                        ${job.salaryMin ? (job.salaryMin / 1000).toFixed(0) : '130'}k – ${job.salaryMax ? (job.salaryMax / 1000).toFixed(0) : '185'}k
                      </span>
                      <span className="text-[9px] font-extrabold tracking-wide text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md border border-emerald-300/40 shrink-0 shadow-2xs">
                        + EQUITY
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1.5 text-[10px] text-slate-500">
                      <MapPin size={11} className="text-slate-400 shrink-0" />
                      <span className="truncate">{job.location || 'San Francisco, CA / Remote'}</span>
                    </div>
                  </div>

                  {/* US Perks Badges */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    <span className="text-[9px] font-semibold text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                      Full Health
                    </span>
                    <span className="text-[9px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200/60">
                      H-1B
                    </span>
                    <span className="text-[9px] font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-200/60">
                      &lt;48hr
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-100 mt-1">
                  <span className="text-[10px] text-slate-400 font-medium">Verified Partner</span>
                  <span className="font-bold text-[11px] text-[#008b97] flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                    View <ChevronRight size={13} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Section 4: Split Showcase - "For Employers: Hire Faster with Built-In Kanban" (Scroll Text Scrub Style) ──── */}
      <EmployerShowcaseSection />

      {/* ── Section 5: Explore by Department ───────────────────────────────────── */}
      <section className="py-24 bg-white border-b border-slate-200/60 relative">
        {/* Soft background ambient gradient for seamless transition into testimonials */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-b from-transparent to-slate-50/50 pointer-events-none" />
        <div className="container relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-[11px] font-bold text-[#008b97] uppercase tracking-widest bg-[#e6f7f8] px-3 py-1 rounded-md border border-[#b2e9ec]">
              Specialized Tracks
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mt-3">
              Explore by Discipline
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Browse top roles across high-growth engineering, product, and leadership fields.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-5">
            {categories.slice(0, 8).map((cat, idx) => {
              const colorSets = [
                { bg: 'bg-[#e6f7f8]', iconBg: 'bg-[#00a7b5]', hover: 'hover:border-[#00a7b5] hover:shadow-[#00a7b5]/15', textHover: 'group-hover:text-[#00a7b5]', glow: 'rgba(0, 167, 181, 0.25)' },
                { bg: 'bg-rose-50', iconBg: 'bg-rose-500', hover: 'hover:border-rose-400 hover:shadow-rose-500/15', textHover: 'group-hover:text-rose-700', glow: 'rgba(244, 63, 94, 0.25)' },
                { bg: 'bg-teal-50', iconBg: 'bg-[#008b97]', hover: 'hover:border-[#008b97] hover:shadow-[#008b97]/15', textHover: 'group-hover:text-[#008b97]', glow: 'rgba(0, 139, 151, 0.25)' },
                { bg: 'bg-amber-50', iconBg: 'bg-amber-500', hover: 'hover:border-amber-400 hover:shadow-amber-500/15', textHover: 'group-hover:text-amber-700', glow: 'rgba(245, 158, 11, 0.25)' },
                { bg: 'bg-emerald-50', iconBg: 'bg-emerald-600', hover: 'hover:border-emerald-400 hover:shadow-emerald-600/15', textHover: 'group-hover:text-emerald-700', glow: 'rgba(16, 185, 129, 0.25)' },
                { bg: 'bg-cyan-50', iconBg: 'bg-cyan-600', hover: 'hover:border-cyan-400 hover:shadow-cyan-600/15', textHover: 'group-hover:text-cyan-700', glow: 'rgba(8, 145, 178, 0.25)' },
                { bg: 'bg-pink-50', iconBg: 'bg-pink-500', hover: 'hover:border-pink-400 hover:shadow-pink-500/15', textHover: 'group-hover:text-pink-700', glow: 'rgba(236, 72, 153, 0.25)' },
                { bg: 'bg-indigo-50', iconBg: 'bg-indigo-600', hover: 'hover:border-indigo-400 hover:shadow-indigo-600/15', textHover: 'group-hover:text-indigo-700', glow: 'rgba(79, 70, 229, 0.25)' },
              ];
              const c = colorSets[idx % colorSets.length];
              return (
                <Link
                  key={cat.label}
                  to={`/jobs?keyword=${encodeURIComponent(cat.query)}`}
                  style={{ animationDelay: `${(idx % 8) * 60}ms` }}
                  className={`discipline-card ${idx >= 6 ? 'hidden md:flex' : 'flex'} flex-col items-center text-center gap-3 p-6 rounded-2xl bg-white border border-slate-200/90 ${c.hover} hover:shadow-2xl cursor-pointer group`}
                >
                  <div
                    className={`discipline-icon-box w-14 h-14 rounded-2xl ${c.iconBg} text-white flex items-center justify-center shadow-md`}
                    style={{
                      boxShadow: `0 8px 18px -4px ${c.glow}`
                    }}
                  >
                    <cat.icon size={26} className="transition-transform duration-300 group-hover:scale-110" />
                  </div>
                  <div className="w-full">
                    <h4 className={`font-bold text-slate-900 text-sm ${c.textHover} transition-colors tracking-tight`}>
                      {cat.label}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 transition-colors group-hover:text-slate-700 font-medium">
                      {cat.count.toLocaleString()} open roles
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Section 6: Testimonials (Modernized Glassmorphism & Proof Metrics) ─── */}
      <TestimonialsSection />

      {/* ── Section 7: MediaNV Teal Gradient CTA Banner ────────────────────────────── */}
      <section className="py-16 px-4" style={{ background: '#f4fafb' }}>
        <div className="container max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl px-8 py-14 md:px-14 md:py-16 flex flex-col md:flex-row items-center justify-between gap-8"
            style={{ background: 'linear-gradient(135deg, #009aa8 0%, #00b4d8 60%, #10b981 100%)' }}>
            {/* Decorative circle */}
            <div className="absolute -left-16 -bottom-16 w-72 h-72 rounded-full opacity-15" style={{ background: 'rgba(255,255,255,0.3)' }} />
            <div className="absolute right-12 -top-10 w-40 h-40 rounded-full opacity-10" style={{ background: 'rgba(255,255,255,0.4)' }} />

            <div className="relative z-10 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-4">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Join 2.5M+ professionals
              </div>
              <h2 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight leading-tight mb-3">
                Ready to Take Your<br />
                <span className="text-white/90">Next Career Leap?</span>
              </h2>
              <p className="text-white/80 text-sm max-w-md leading-relaxed">
                Discover elite opportunities and connect with world-class companies on the platform trusted by top engineers and founders.
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="px-8 py-3.5 rounded-full bg-white text-[#008b97] font-extrabold text-sm uppercase tracking-wide shadow-lg hover:shadow-xl hover:scale-105 transition-all text-center"
              >
                Create Free Account
              </Link>
              <Link
                to="/jobs"
                className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs"
              >
                <span>Browse All Jobs</span>
                <span>→</span>
              </Link>
              <div className="flex items-center gap-2 mt-1 text-white/90 text-[11px] font-medium bg-black/10 px-3 py-1 rounded-full backdrop-blur-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>48+ verified roles added in the last 24h</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
