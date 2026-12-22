'use client';

import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Briefcase, Building2, ChevronLeft, ChevronRight,
  SlidersHorizontal, Clock, DollarSign, Bookmark, Sparkles, Zap, Flame, X,
  CheckCircle, AlertCircle, Loader2, FileText, Upload, LayoutGrid, List,
  ShieldCheck, ArrowUpRight, Star, ArrowRight, Check
} from 'lucide-react';
import type { Resume } from '@/types';
import api from '../../api/client';
import { useAuth } from '@/store/auth';
import { formatTimeAgo, formatUSTime } from '@/utils/date';
import SeoHead from '@/components/common/SeoHead';
import ParticleBackground from '@/components/common/ParticleBackground';
import JobAlertBanner from '@/components/common/JobAlertBanner';
import { buildBreadcrumbSchema } from '@/utils/seoSchema';
import { formatSalaryRange } from '@/utils/salary';

const PAGE_SIZE = 8;

// Top company branding palette & logo helper
const COMPANY_LOGOS: Record<string, string> = {
  openai: 'https://www.google.com/s2/favicons?domain=openai.com&sz=128',
  google: 'https://www.google.com/s2/favicons?domain=google.com&sz=128',
  amazon: 'https://www.google.com/s2/favicons?domain=amazon.com&sz=128',
  stripe: 'https://www.google.com/s2/favicons?domain=stripe.com&sz=128',
  netflix: 'https://www.google.com/s2/favicons?domain=netflix.com&sz=128',
  apple: 'https://www.google.com/s2/favicons?domain=apple.com&sz=128',
  nvidia: 'https://www.google.com/s2/favicons?domain=nvidia.com&sz=128',
  microsoft: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128',
  meta: 'https://www.google.com/s2/favicons?domain=meta.com&sz=128',
  uber: 'https://www.google.com/s2/favicons?domain=uber.com&sz=128',
  airbnb: 'https://www.google.com/s2/favicons?domain=airbnb.com&sz=128',
  figma: 'https://www.google.com/s2/favicons?domain=figma.com&sz=128',
  vercel: 'https://www.google.com/s2/favicons?domain=vercel.com&sz=128',
  snowflake: 'https://www.google.com/s2/favicons?domain=snowflake.com&sz=128',
  databricks: 'https://www.google.com/s2/favicons?domain=databricks.com&sz=128',
  doordash: 'https://www.google.com/s2/favicons?domain=doordash.com&sz=128',
  cloudflare: 'https://www.google.com/s2/favicons?domain=cloudflare.com&sz=128',
  anthropic: 'https://www.google.com/s2/favicons?domain=anthropic.com&sz=128',
  scale: 'https://www.google.com/s2/favicons?domain=scale.com&sz=128',
  scaleai: 'https://www.google.com/s2/favicons?domain=scale.com&sz=128',
  linear: 'https://www.google.com/s2/favicons?domain=linear.app&sz=128',
  datadog: 'https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128',
  notion: 'https://www.google.com/s2/favicons?domain=notion.so&sz=128',
  github: 'https://www.google.com/s2/favicons?domain=github.com&sz=128',
  coinbase: 'https://www.google.com/s2/favicons?domain=coinbase.com&sz=128',
};

const getCompanyColor = (name: string = '') => {
  const colors = [
    { bg: 'bg-emerald-500 text-white', border: 'border-emerald-600' },
    { bg: 'bg-indigo-600 text-white', border: 'border-indigo-700' },
    { bg: 'bg-teal-600 text-white', border: 'border-teal-700' },
    { bg: 'bg-purple-600 text-white', border: 'border-purple-700' },
    { bg: 'bg-sky-600 text-white', border: 'border-sky-700' },
    { bg: 'bg-rose-600 text-white', border: 'border-rose-700' },
    { bg: 'bg-amber-600 text-white', border: 'border-amber-700' },
    { bg: 'bg-cyan-600 text-white', border: 'border-cyan-700' },
    { bg: 'bg-violet-600 text-white', border: 'border-violet-700' },
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % colors.length;
  return colors[idx];
};

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [allJobs, setAllJobs] = useState<any[]>([]);
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [experienceText, setExperienceText] = useState(searchParams.get('experienceText') || '');
  const [selectedType, setSelectedType] = useState<string[]>([]);
  const [selectedMode, setSelectedMode] = useState<string[]>([]);
  const [selectedExp, setSelectedExp] = useState<string[]>([]);
  const [minSalary, setMinSalary] = useState<number>(0);
  const [quickFilter, setQuickFilter] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'split' | 'dense'>('split');

  const normalizeJob = (j: any) => {
    const sal = formatSalaryRange(j.salaryMin, j.salaryMax);
    const companyName = j.company?.name || j.companyName || 'Company';
    const cleanSlug = companyName.toLowerCase().replace(/[^a-z0-9]/g, '');
    const companySlug = j.company?.slug || cleanSlug;

    // Check direct logo, preset company mapping, or fallback to high-res Google favicon
    const matchedPreset = COMPANY_LOGOS[companySlug] || COMPANY_LOGOS[cleanSlug];
    const companyLogo = j.company?.logo || matchedPreset || (companyName.length > 2 && !companyName.includes(' ') ? `https://www.google.com/s2/favicons?domain=${companyName.toLowerCase()}.com&sz=128` : null);

    let skillsList: string[] = [];
    if (Array.isArray(j.skills)) {
      skillsList = j.skills;
    } else if (typeof j.skills === 'string') {
      try {
        const parsed = JSON.parse(j.skills);
        if (Array.isArray(parsed)) skillsList = parsed;
      } catch {
        skillsList = j.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
      }
    }

    return {
      ...j,
      skills: skillsList,
      companyName,
      companySlug,
      companyLogo,
      companyInitial: companyName.slice(0, 2).toUpperCase(),
      jobTypeLabel: j.jobType ? j.jobType.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Full Time',
      workModeLabel: j.workMode ? j.workMode.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'On-site',
      expLabel: j.experienceLevel ? j.experienceLevel.charAt(0).toUpperCase() + j.experienceLevel.slice(1) : 'Mid',
      postedLabel: formatTimeAgo(j.createdAt),
      postedUSTime: formatUSTime(j.createdAt),
      jobTypeKey: j.jobType || '',
      workModeKey: j.workMode || '',
      expKey: j.experienceLevel || '',
      salaryFormatted: sal.formatted,
      salaryMinK: sal.minK,
      salaryMaxK: sal.maxK,
    };
  };

  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Apply modal states
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [appliedJobIds, setAppliedJobIds] = useState<Set<string>>(new Set());

  // Guest Apply & Nudge Modal states
  const [showNudgeModal, setShowNudgeModal] = useState(false);
  const [showGuestModal, setShowGuestModal] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCoverLetter, setGuestCoverLetter] = useState('');
  const [guestFile, setGuestFile] = useState<File | null>(null);
  const [submittingGuest, setSubmittingGuest] = useState(false);
  const [guestError, setGuestError] = useState<string | null>(null);
  const [guestSuccess, setGuestSuccess] = useState(false);

  // Load user applications
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'job_seeker') return;
    api.get('/applications/me')
      .then(res => {
        if (Array.isArray(res.data)) {
          setAppliedJobIds(new Set(res.data.map((a: any) => a.job?.id).filter(Boolean)));
        }
      })
      .catch(() => { });
  }, [isAuthenticated, user]);

  const handleOpenApply = async (jobToApply: any) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedJob(jobToApply);
    setApplyError(null);
    setApplySuccess(false);

    if (user?.role === 'employer') {
      setApplyError('You are currently logged in as an Employer. Applications can only be submitted from Job Seeker or Admin accounts.');
      setShowApplyModal(true);
      return;
    }

    try {
      const res = await api.get<Resume[]>('/resumes');
      setResumes(res.data);
      const defaultRes = res.data.find((r) => r.isDefault) || res.data[0];
      if (defaultRes) {
        setSelectedResumeId(defaultRes.id);
      }
    } catch (e) {
      console.error('Failed to load resumes', e);
    }
    setShowApplyModal(true);
  };

  const handleQuickUpload = async (file: File) => {
    setUploadingResume(true);
    setApplyError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('syncSkills', 'true');
      const res = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const newResume = res.data.resume || res.data;
      setResumes((prev) => [newResume, ...prev]);
      setSelectedResumeId(newResume.id);
    } catch (err: any) {
      console.error('Failed to upload resume', err);
      setApplyError(err?.response?.data?.message || 'Failed to upload resume file.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleSubmitApplication = async () => {
    if (!selectedResumeId) {
      setApplyError('Please select a resume to attach to your application.');
      return;
    }
    if (!selectedJob) return;

    setSubmittingApply(true);
    setApplyError(null);

    try {
      await api.post(`/applications/${selectedJob.id}`, {
        coverLetter: coverLetter.trim() || undefined,
        resumeId: selectedResumeId,
      });

      setAppliedJobIds(prev => new Set(prev).add(selectedJob.id));
      setApplySuccess(true);
      setTimeout(() => {
        setShowApplyModal(false);
      }, 1500);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to submit application. Please try again.';
      setApplyError(message);
    } finally {
      setSubmittingApply(false);
    }
  };

  const handleSubmitGuestApplication = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedJob) return;
    if (!guestName.trim()) {
      setGuestError('Please enter your full name.');
      return;
    }
    if (!guestEmail.trim() || !guestEmail.includes('@')) {
      setGuestError('Please enter a valid email address.');
      return;
    }
    if (!guestFile) {
      setGuestError('Please attach your resume file (PDF or DOCX).');
      return;
    }

    setSubmittingGuest(true);
    setGuestError(null);

    try {
      const formData = new FormData();
      formData.append('fullName', guestName.trim());
      formData.append('email', guestEmail.trim());
      if (guestPhone.trim()) formData.append('phone', guestPhone.trim());
      if (guestCoverLetter.trim()) formData.append('coverLetter', guestCoverLetter.trim());
      formData.append('file', guestFile);

      await api.post(`/applications/guest-apply/${selectedJob.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setAppliedJobIds(prev => new Set(prev).add(selectedJob.id));
      setGuestSuccess(true);
      setTimeout(() => {
        setShowGuestModal(false);
      }, 2400);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to submit application. Please try again.';
      setGuestError(message);
    } finally {
      setSubmittingGuest(false);
    }
  };

  const fetchJobs = useCallback(() => {
    setLoading(true);
    const params: any = {};
    if (keyword) params.keyword = keyword;
    if (location) params.location = location;
    if (experienceText) params.experienceText = experienceText;
    setSearchParams(params, { replace: true });

    api.get('/jobs', { params })
      .then(res => {
        // Sort strictly by createdAt descending so newest jobs are first
        const sorted = (res.data || []).slice().sort((a: any, b: any) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        const norm = sorted.map(normalizeJob);
        setAllJobs(norm);
        if (norm.length > 0 && !selectedJob) {
          setSelectedJob(norm[0]);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyword, location, experienceText]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  // Load saved job IDs for the current seeker
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'job_seeker') return;
    api.get('/saved-jobs/me')
      .then(res => {
        if (Array.isArray(res.data)) {
          setSavedIds(new Set(res.data.map((s: any) => s.job?.id).filter(Boolean)));
        }
      })
      .catch(() => { });
  }, [isAuthenticated, user]);

  const handleToggleSave = async (e: React.MouseEvent, jobId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user?.role !== 'job_seeker') return;
    setTogglingId(jobId);
    try {
      if (savedIds.has(jobId)) {
        await api.delete(`/saved-jobs/${jobId}`);
        setSavedIds(prev => { const n = new Set(prev); n.delete(jobId); return n; });
      } else {
        await api.post(`/saved-jobs/${jobId}`);
        setSavedIds(prev => new Set(prev).add(jobId));
      }
    } catch (err) {
      console.error('Save toggle failed', err);
    } finally {
      setTogglingId(null);
    }
  };

  const filtered = allJobs.filter((j) => {
    // Quick filter chips
    if (quickFilter === 'remote' && j.workModeKey !== 'remote') return false;
    if (quickFilter === 'featured' && !j.isFeatured) return false;
    if (quickFilter === 'high_salary' && (j.salaryMax || j.salaryMin || 0) < 100000) return false;
    if (quickFilter === 'full_time' && j.jobTypeKey !== 'full_time') return false;

    // Sidebar checkboxes
    if (selectedType.length) {
      const match = selectedType.some(t => t.toLowerCase().replace(/\s+/g, '_') === j.jobTypeKey.toLowerCase());
      if (!match) return false;
    }
    if (selectedMode.length) {
      const match = selectedMode.some(m => m.toLowerCase().replace(/[- ]/g, '_') === j.workModeKey.toLowerCase() || (m === 'On-site' && j.workModeKey === 'on_site'));
      if (!match) return false;
    }
    if (selectedExp.length) {
      const match = selectedExp.some(e => e.toLowerCase() === j.expKey.toLowerCase());
      if (!match) return false;
    }

    // Category filter
    if (selectedCategories.length) {
      const catName = j.category?.name || '';
      if (!selectedCategories.includes(catName)) return false;
    }

    // Salary slider filter
    if (minSalary > 0) {
      const jobMax = j.salaryMax || j.salaryMin || 0;
      if (jobMax < minSalary) return false;
    }

    return true;
  });

  // Keep selectedJob synchronized when list changes
  useEffect(() => {
    if (!selectedJob && filtered.length > 0) {
      setSelectedJob(filtered[0]);
    }
  }, [filtered, selectedJob]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleFilter = (arr: string[], setArr: (a: string[]) => void, val: string) => {
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
    setPage(1);
  };

  const jobsBreadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Home', item: '/' },
    { name: 'Jobs', item: '/jobs' },
  ]);

  return (
    <>
      <SeoHead
        title={keyword ? `Search Results for "${keyword}" | US Tech Jobs` : 'Verified US Tech Jobs & Direct Hiring Roles'}
        description="Search thousands of verified US software engineer, AI, and remote technology jobs with direct hiring manager reviews and transparent salaries."
        canonicalPath="/jobs"
        keywords="US tech jobs, software engineer jobs, remote developer roles, hiring managers direct"
        schema={jobsBreadcrumbSchema}
        schemaId="jobs-page-schema"
      />
      {/* Modern Search Hero Bar */}
      <div
        className="relative overflow-hidden border-b border-slate-800/80 py-10 px-4 text-white"
        style={{
          background: [
            'linear-gradient(to bottom, transparent 60%, rgba(2, 6, 18, 0.88) 100%)',
            'linear-gradient(to right, rgba(2, 6, 18, 0.60) 0%, rgba(2, 6, 18, 0.30) 38%, transparent 60%)',
            'radial-gradient(ellipse at 18% 18%, rgba(0, 167, 181, 0.18) 0%, transparent 50%)',
            'radial-gradient(ellipse at 55% 5%, rgba(0, 225, 240, 0.06) 0%, transparent 40%)',
            'radial-gradient(ellipse at 90% 90%, rgba(80, 90, 220, 0.12) 0%, transparent 40%)',
            'linear-gradient(180deg, rgba(2, 6, 18, 0.38) 0%, rgba(4, 10, 28, 0.20) 50%, rgba(2, 6, 18, 0.45) 100%)',
            "url('/images/hero_pro_bg.jpg') center 40%/cover no-repeat",
          ].join(', '),
        }}
      >
        <ParticleBackground
          particleColor="0, 225, 240"
          lineColor="56, 189, 248"
          particleCount={55}
        />
        <div className="relative z-10 container max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="inline-block text-xs font-mono font-bold tracking-wider text-teal-400 uppercase mb-1">
                Explore Opportunities
              </span>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                Find Your Next Dream Role
              </h1>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Sparkles size={14} className="text-teal-400" /> AI Matched</span>
              <span>•</span>
              <span>{allJobs.length} Live Openings</span>
            </div>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); setPage(1); fetchJobs(); }}
            className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-0 bg-white p-2 rounded-2xl shadow-2xl shadow-black/40 md:divide-x divide-slate-100 items-center ring-1 ring-white/10"
          >
            <div className="relative flex items-center group">
              <Search size={18} className="absolute left-3.5 text-slate-400 group-focus-within:text-[#00a7b5] transition-colors pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-semibold py-3.5 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                placeholder="Role, tech stack (React, Go, ML)..."
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
              />
            </div>
            <div className="relative flex items-center group">
              <MapPin size={18} className="absolute left-3.5 text-slate-400 group-focus-within:text-[#00a7b5] transition-colors pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-semibold py-3.5 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                placeholder="San Francisco, NYC, or Remote..."
                value={location}
                onChange={(e) => { setLocation(e.target.value); setPage(1); }}
              />
            </div>
            <div className="relative flex items-center group">
              <Briefcase size={18} className="absolute left-3.5 text-slate-400 group-focus-within:text-[#00a7b5] transition-colors pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-semibold py-3.5 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400 placeholder:font-normal"
                placeholder="Level (Senior, Staff, Lead)..."
                value={experienceText}
                onChange={(e) => { setExperienceText(e.target.value); setPage(1); }}
              />
            </div>
            <div className="p-1">
              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#00a7b5] to-[#008b97] hover:from-[#0096a3] hover:to-[#007b86] text-white font-extrabold text-sm transition-all shadow-lg shadow-teal-500/30 hover:shadow-teal-500/40 flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
              >
                <Search size={16} strokeWidth={2.5} />
                <span>Search US Roles</span>
              </button>
            </div>
          </form>

          {/* Quick Filter Chips */}
          <div className="flex gap-2 mt-5 flex-wrap items-center">
            <span className="text-xs font-semibold text-slate-400">Quick Filters:</span>
            {[
              { key: 'remote', label: '🇺🇸 Remote (US Only)', icon: Zap },
              { key: 'high_salary', label: '💰 $120k+ Base', icon: DollarSign },
              { key: 'featured', label: '⚡ Direct to Founder', icon: Flame },
              { key: 'full_time', label: '🚀 Full-Time Tech', icon: Briefcase },
            ].map((chip) => {
              const isActive = quickFilter === chip.key;
              const Icon = chip.icon;
              return (
                <button
                  key={chip.key}
                  onClick={() => {
                    setQuickFilter(isActive ? null : chip.key);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${isActive
                    ? 'bg-[#00a7b5] text-white shadow-md shadow-teal-500/20'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                    }`}
                >
                  <Icon size={12} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span>{chip.label}</span>
                  {isActive && <X size={12} className="ml-1" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split Discovery Section */}
      <section className="py-8 bg-slate-50 min-h-screen">
        <div className="container max-w-7xl mx-auto">
          {/* Global Job Alert Banner placed at the top of the discovery container */}
          <div className="mb-6">
            <JobAlertBanner variant="strip" dismissible />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

            {/* Left Filter Sidebar (3 cols) */}
            <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs sticky top-24">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal size={15} className="text-[#00a7b5]" /> Filter Roles
                </h3>
                {(selectedType.length > 0 || selectedMode.length > 0 || selectedExp.length > 0 || selectedCategories.length > 0 || minSalary > 0) && (
                  <button
                    onClick={() => { setSelectedType([]); setSelectedMode([]); setSelectedExp([]); setSelectedCategories([]); setMinSalary(0); setPage(1); }}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                  >
                    Reset all
                  </button>
                )}
              </div>

              {/* Job Type */}
              <div className="mb-5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2.5">Job Type</h4>
                {['Full Time', 'Part Time', 'Contract', 'Internship'].map((t) => (
                  <label key={t} className="flex items-center gap-2.5 py-1.5 cursor-pointer text-xs font-medium text-slate-700 hover:text-[#00a7b5] transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedType.includes(t)}
                      onChange={() => toggleFilter(selectedType, setSelectedType, t)}
                      className="rounded border-slate-300 text-[#00a7b5] focus:ring-[#00a7b5]"
                    />
                    <span>{t}</span>
                  </label>
                ))}
              </div>

              {/* Work Mode */}
              <div className="mb-5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2.5">Work Mode</h4>
                {['Remote', 'Hybrid', 'On-site'].map((m) => (
                  <label key={m} className="flex items-center gap-2.5 py-1.5 cursor-pointer text-xs font-medium text-slate-700 hover:text-[#00a7b5] transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedMode.includes(m)}
                      onChange={() => toggleFilter(selectedMode, setSelectedMode, m)}
                      className="rounded border-slate-300 text-[#00a7b5] focus:ring-[#00a7b5]"
                    />
                    <span>{m}</span>
                  </label>
                ))}
              </div>

              {/* Experience */}
              <div className="mb-5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2.5">Experience Level</h4>
                {['Entry', 'Mid', 'Senior', 'Executive'].map((e) => (
                  <label key={e} className="flex items-center gap-2.5 py-1.5 cursor-pointer text-xs font-medium text-slate-700 hover:text-[#00a7b5] transition-colors">
                    <input
                      type="checkbox"
                      checked={selectedExp.includes(e)}
                      onChange={() => toggleFilter(selectedExp, setSelectedExp, e)}
                      className="rounded border-slate-300 text-[#00a7b5] focus:ring-[#00a7b5]"
                    />
                    <span>{e}</span>
                  </label>
                ))}
              </div>

              {/* Category */}
              {(() => {
                const cats = Array.from(
                  new Map(
                    allJobs
                      .filter(j => j.category?.name)
                      .map(j => [j.category.name, j.category])
                  ).values()
                ).sort((a: any, b: any) => a.name.localeCompare(b.name));
                if (cats.length === 0) return null;
                return (
                  <div className="mb-5">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-2.5">Category</h4>
                    {cats.map((cat: any) => {
                      const count = allJobs.filter(j => j.category?.name === cat.name).length;
                      return (
                        <label key={cat.id || cat.name} className="flex items-center justify-between gap-2.5 py-1.5 cursor-pointer group">
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(cat.name)}
                              onChange={() => toggleFilter(selectedCategories, setSelectedCategories, cat.name)}
                              className="rounded border-slate-300 text-[#00a7b5] focus:ring-[#00a7b5]"
                            />
                            <span className="text-xs font-medium text-slate-700 group-hover:text-[#008b97] transition-colors">{cat.name}</span>
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{count}</span>
                        </label>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Salary Slider */}
              <div className="pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400">Min Salary</h4>
                  <span className="text-xs font-extrabold text-[#00a7b5] font-mono">
                    {minSalary === 0 ? 'Any' : `$${(minSalary / 1000).toFixed(0)}k+`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200000"
                  step="10000"
                  value={minSalary}
                  onChange={(e) => {
                    setMinSalary(Number(e.target.value));
                    setPage(1);
                  }}
                  className="w-full accent-[#00a7b5] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                  <span>$0</span>
                  <span>$100k</span>
                  <span>$200k+</span>
                </div>
              </div>
            </aside>

            {/* Middle & Right Results Area */}
            <div className={viewMode === 'dense' ? 'lg:col-span-9 space-y-4' : 'lg:col-span-5 space-y-3'}>
              <div className="flex items-center justify-between px-1 mb-2 flex-wrap gap-2">
                <span className="text-xs font-bold text-slate-500">
                  Showing <strong className="text-slate-900">{filtered.length}</strong> matching roles
                </span>

                {/* View Mode Toggle: Split vs. Dense Table */}
                <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 gap-1 shadow-2xs">
                  <button
                    onClick={() => setViewMode('split')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${viewMode === 'split'
                      ? 'bg-teal-50 text-teal-800 shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-900'
                      }`}
                  >
                    <LayoutGrid size={13} />
                    <span>Split View</span>
                  </button>
                  <button
                    onClick={() => setViewMode('dense')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${viewMode === 'dense'
                      ? 'bg-[#00a7b5] text-white shadow-2xs font-extrabold'
                      : 'text-slate-500 hover:text-slate-900'
                      }`}
                  >
                    <List size={13} />
                    <span>Dense Table (Otta / Levels)</span>
                  </button>
                </div>
              </div>

              {loading ? (
                // Shimmer Skeletons
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl skeleton flex-shrink-0" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 w-3/4 skeleton" />
                        <div className="h-3 w-1/2 skeleton" />
                      </div>
                    </div>
                    <div className="h-3 w-full skeleton" />
                    <div className="flex gap-2 pt-2">
                      <div className="h-6 w-16 skeleton rounded-full" />
                      <div className="h-6 w-20 skeleton rounded-full" />
                    </div>
                  </div>
                ))
              ) : paginated.length === 0 ? (
                <div className="bg-white rounded-2xl p-10 text-center border border-dashed border-slate-300">
                  <Search size={40} className="text-slate-300 mx-auto mb-3" />
                  <h4 className="font-bold text-slate-800 text-sm">No jobs match your criteria</h4>
                  <p className="text-xs text-slate-500 mt-1">Try resetting your filters or adjusting your search term.</p>
                </div>
              ) : viewMode === 'dense' ? (
                /* Elegant & Spacious High-Density List View (LinkedIn / Otta Style) */
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
                  {paginated.map((job) => {
                    const isApplied = appliedJobIds.has(job.id);
                    const isSaved = savedIds.has(job.id);

                    return (
                      <div
                        key={job.id}
                        className="p-4 sm:p-5 hover:bg-slate-50/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                      >
                        {/* Company & Role */}
                        <div className="flex items-center gap-3.5 min-w-[280px]">
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-100 text-blue-700 font-extrabold text-sm flex items-center justify-center shrink-0 border border-blue-200/60 shadow-2xs">
                            {job.companyInitial}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <Link
                                to={`/jobs/${job.slug || job.id}`}
                                className="font-extrabold text-sm text-slate-900 group-hover:text-blue-600 transition-colors truncate"
                              >
                                {job.title}
                              </Link>
                              {job.isFeatured && (
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 shrink-0">
                                  Featured
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-0.5">
                              <span className="font-bold text-slate-700">{job.companyName}</span>
                              <span>·</span>
                              <span>{job.location || 'Remote (US)'}</span>
                            </div>
                          </div>
                        </div>

                        {/* Badges / Metadata */}
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold border border-emerald-200/60 text-[11px]">
                            {job.workModeLabel}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-semibold border border-purple-200/50 text-[11px]">
                            H-1B Sponsor
                          </span>
                          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-medium text-[11px]">
                            {job.expLabel}
                          </span>
                        </div>

                        {/* Salary & Posted */}
                        <div className="text-left md:text-right shrink-0">
                          <div className="font-mono font-black text-slate-900 text-sm">
                            {job.salaryMin > 0 ? `$${(job.salaryMin / 1000).toFixed(0)}k – $${(job.salaryMax / 1000).toFixed(0)}k` : 'Competitive'}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {job.postedLabel}
                          </div>
                        </div>

                        {/* Action buttons */}
                        <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                          <Link
                            to={`/jobs/${job.slug || job.id}`}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-blue-600 hover:bg-slate-100 transition-colors"
                          >
                            Details
                          </Link>
                          {isApplied ? (
                            <span className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                              ✓ Applied
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                if (isAuthenticated) {
                                  handleOpenApply(job);
                                } else {
                                  setSelectedJob(job);
                                  setShowNudgeModal(true);
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-xs transition-all shadow-sm shadow-teal-500/20 cursor-pointer"
                            >
                              Apply
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                paginated.map((job) => {
                  const isSelected = selectedJob?.id === job.id;
                  const isSaved = savedIds.has(job.id);
                  const colorScheme = getCompanyColor(job.companyName);

                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`job-card-lift bg-white rounded-2xl p-5 border cursor-pointer relative transition-all duration-200 group ${isSelected
                        ? 'border-[#00a7b5] shadow-lg shadow-teal-500/10 ring-2 ring-[#00a7b5]/25 -translate-y-0.5'
                        : 'border-slate-200/90 hover:border-slate-300 hover:shadow-md hover:-translate-y-0.5'
                        }`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 mb-3.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200/70 text-[11px] font-mono font-bold text-emerald-800 shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            {job.salaryFormatted || (job.salaryMin > 0 ? `$${(job.salaryMin / 1000).toFixed(0)}k–$${(job.salaryMax / 1000).toFixed(0)}k/yr` : 'Competitive Comp')}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200/60">
                            {job.workModeLabel}
                          </span>
                        </div>

                        {job.isFeatured && (
                          <span className="text-[10px] font-extrabold text-amber-800 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-2xs shrink-0">
                            <Flame size={11} className="text-amber-500 fill-amber-500" /> Hot Role
                          </span>
                        )}
                      </div>

                      <div className="flex gap-4 items-start">
                        {/* Company Logo or Initials Badge */}
                        <div className="w-13 h-13 rounded-2xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform overflow-hidden">
                          {job.companyLogo ? (
                            <img
                              src={job.companyLogo}
                              alt={job.companyName}
                              className="w-10 h-10 object-contain rounded-xl"
                              onError={(e) => {
                                const target = e.currentTarget;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent && !parent.querySelector('.fallback-initial')) {
                                  const fallback = document.createElement('div');
                                  fallback.className = `w-full h-full rounded-xl flex items-center justify-center font-black text-sm fallback-initial ${colorScheme.bg}`;
                                  fallback.innerText = job.companyInitial;
                                  parent.appendChild(fallback);
                                }
                              }}
                            />
                          ) : (
                            <div className={`w-full h-full rounded-xl flex items-center justify-center font-black text-sm ${colorScheme.bg}`}>
                              {job.companyInitial}
                            </div>
                          )}
                        </div>

                        {/* Title & Metadata */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 justify-between">
                            <h3 className="font-black text-sm text-slate-900 group-hover:text-[#008b97] transition-colors truncate leading-snug">
                              {job.title}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-600 mt-1">
                            <span className="text-slate-800">{job.companyName}</span>
                            <span className="text-slate-300">·</span>
                            <span className="flex items-center gap-1 text-slate-500 font-medium">
                              <MapPin size={11} className="text-slate-400" /> {job.location || 'Remote (US)'}
                            </span>
                            <span className="text-slate-300">·</span>
                            <span className="text-slate-400 font-medium text-[11px] flex items-center gap-1">
                              <Clock size={11} /> {job.postedLabel}
                            </span>
                          </div>

                          {/* Skill Tags */}
                          {job.skills && job.skills.length > 0 && (
                            <div className="flex gap-1.5 mt-3 flex-wrap items-center">
                              {job.skills.slice(0, 4).map((skill: string) => (
                                <span
                                  key={skill}
                                  className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 text-[10px] font-semibold border border-slate-200/70"
                                >
                                  {skill}
                                </span>
                              ))}
                              {job.skills.length > 4 && (
                                <span className="text-[10px] font-bold text-slate-400">
                                  +{job.skills.length - 4} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bottom action trigger for mobile */}
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 lg:hidden">
                        <Link to={`/jobs/${job.id}`} className="text-xs font-bold text-[#00a7b5] flex items-center gap-1">
                          View Full Details <ChevronRight size={13} />
                        </Link>
                        {isAuthenticated && user?.role === 'job_seeker' && (
                          <button
                            onClick={(e) => handleToggleSave(e, job.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-[#00a7b5] hover:bg-slate-50"
                          >
                            <Bookmark size={15} fill={isSaved ? '#00a7b5' : 'none'} className={isSaved ? 'text-[#00a7b5]' : ''} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-1.5 pt-4">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-white"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${p === page
                        ? 'bg-[#00a7b5] text-white shadow-sm shadow-teal-500/20'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-30 hover:bg-white"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Right: Sticky LinkedIn-Style Live Detail Pane (4 cols) - visible in split viewMode */}
            {viewMode === 'split' && (
              <div className="hidden lg:block lg:col-span-4 sticky top-24">
                {selectedJob ? (
                  <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm max-h-[82vh] overflow-y-auto">
                    {/* Top company & job header */}
                    <div className="flex items-start justify-between gap-3 pb-5 border-b border-slate-100">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shadow-xs flex-shrink-0 overflow-hidden">
                          {selectedJob.companyLogo ? (
                            <img
                              src={selectedJob.companyLogo}
                              alt={selectedJob.companyName}
                              className="w-11 h-11 object-contain rounded-xl"
                              onError={(e) => {
                                const target = e.currentTarget;
                                target.style.display = 'none';
                                const parent = target.parentElement;
                                if (parent && !parent.querySelector('.fallback-initial-right')) {
                                  const fallback = document.createElement('div');
                                  fallback.className = 'w-full h-full rounded-xl bg-gradient-to-br from-[#00a7b5] to-[#008b97] text-white font-black text-base flex items-center justify-center shadow-sm fallback-initial-right';
                                  fallback.innerText = selectedJob.companyInitial;
                                  parent.appendChild(fallback);
                                }
                              }}
                            />
                          ) : (
                            <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#00a7b5] to-[#008b97] text-white font-black text-base flex items-center justify-center shadow-sm">
                              {selectedJob.companyInitial}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{selectedJob.companyName}</p>
                          <h2 className="text-base font-black text-slate-900 leading-tight mt-0.5">{selectedJob.title}</h2>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Chips */}
                    <div className="grid grid-cols-2 gap-2 my-4">
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Compensation</span>
                        <span className="text-xs font-bold text-slate-800 font-mono mt-0.5 block">
                          {selectedJob.salaryFormatted || (selectedJob.salaryMin > 0 ? `$${(selectedJob.salaryMin / 1000).toFixed(0)}k–$${(selectedJob.salaryMax / 1000).toFixed(0)}k /yr` : 'Competitive')}
                        </span>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Workplace</span>
                        <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                          {selectedJob.workModeLabel} ({selectedJob.location})
                        </span>
                      </div>
                    </div>

                    {/* CTA Buttons */}
                    <div className="mb-5">
                      {appliedJobIds.has(selectedJob.id) ? (
                        <div className="flex items-center gap-2">
                          <span className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300/80 text-xs font-bold flex items-center justify-center gap-1.5">
                            <CheckCircle size={15} className="text-emerald-600" /> Applied!
                          </span>
                          <Link
                            to={`/jobs/${selectedJob.id}`}
                            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                            title="View Full Spec Page"
                          >
                            <ChevronRight size={16} />
                          </Link>
                        </div>
                      ) : isAuthenticated ? (
                        <div className="flex items-center gap-2">
                          {user?.role === 'employer' ? (
                            <Link
                              to={`/jobs/${selectedJob.id}`}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-extrabold shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.98]"
                            >
                              View Job Details <ChevronRight size={14} />
                            </Link>
                          ) : (
                            <>
                              <button
                                onClick={() => handleOpenApply(selectedJob)}
                                className="flex-1 py-2.5 px-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-extrabold shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                              >
                                <Zap size={14} /> 1-Click Profile Apply
                              </button>
                              <Link
                                to={`/jobs/${selectedJob.id}`}
                                className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                                title="View Full Spec Page"
                              >
                                <ChevronRight size={16} />
                              </Link>
                            </>
                          )}
                          {user?.role === 'job_seeker' && (
                            <button
                              onClick={(e) => handleToggleSave(e, selectedJob.id)}
                              className={`p-2.5 rounded-xl border transition-colors ${savedIds.has(selectedJob.id)
                                ? 'bg-teal-50 border-teal-300 text-teal-800'
                                : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                                }`}
                              title={savedIds.has(selectedJob.id) ? 'Unsave' : 'Save for later'}
                            >
                              <Bookmark size={16} fill={savedIds.has(selectedJob.id) ? '#00a7b5' : 'none'} className={savedIds.has(selectedJob.id) ? 'text-teal-600' : ''} />
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {/* Option 1: Apply without Login */}
                          <button
                            onClick={() => {
                              setSelectedJob(selectedJob);
                              setShowNudgeModal(true);
                            }}
                            className="w-full py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer border border-slate-700/80"
                          >
                            <Zap size={14} className="text-amber-400 fill-amber-400" />
                            <span>Apply without Login</span>
                          </button>

                          {/* Option 2: Login & Apply */}
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => navigate(`/login?redirect=${encodeURIComponent(`/jobs/${selectedJob.id}`)}`)}
                              className="flex-1 py-2.5 px-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-extrabold shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.98] cursor-pointer"
                            >
                              <ShieldCheck size={14} />
                              <span>Login & Apply</span>
                            </button>
                            <Link
                              to={`/jobs/${selectedJob.id}`}
                              className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                              title="View Full Spec Page"
                            >
                              <ChevronRight size={16} />
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Skills Snapshot */}
                    {Array.isArray(selectedJob.skills) && selectedJob.skills.length > 0 && (
                      <div className="mb-5">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Required Skills</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedJob.skills.slice(0, 6).map((sk: string) => (
                            <span key={sk} className="px-2.5 py-1 rounded-lg bg-teal-50/70 text-teal-900 text-[11px] font-semibold border border-teal-200/50">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Job Overview Excerpt */}
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Role Overview</h4>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-6 whitespace-pre-line">
                        {selectedJob.description || 'Join our high performing team to drive impactful digital solutions. We offer competitive packages, flexible work environments, and career advancement.'}
                      </p>
                    </div>

                    {/* View Full Page Link */}
                    <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                      <Link
                        to={`/jobs/${selectedJob.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#00a7b5] hover:text-[#008b97] transition-colors"
                      >
                        Open comprehensive job page <ChevronRight size={13} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-400">
                    <Briefcase size={36} className="mx-auto mb-2 text-slate-300" />
                    <p className="text-xs font-medium">Select a job from the list to preview details here.</p>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </section>

      {/* Easy Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-fadeInUp">
            <div className="flex items-start justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Quick Application</span>
                <h3 className="text-base font-extrabold text-slate-900 mt-0.5">Apply for {selectedJob.title}</h3>
                <p className="text-xs text-slate-500">{selectedJob.companyName} • {selectedJob.location}</p>
              </div>
              <button
                onClick={() => setShowApplyModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {applySuccess ? (
              <div className="text-center py-8">
                <CheckCircle size={48} className="text-emerald-500 mx-auto mb-3" />
                <h4 className="font-bold text-slate-900 text-base">Application Submitted!</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Your application and resume have been delivered directly to the hiring manager at {selectedJob.companyName}.
                </p>
              </div>
            ) : (
              <>
                {applyError && (
                  <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-700 rounded-xl text-xs mb-4 border border-rose-200">
                    <AlertCircle size={15} />
                    <span>{applyError}</span>
                  </div>
                )}

                {/* Resume Selector */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Select Resume <span className="text-rose-500">*</span></label>
                    <Link to="/dashboard/resumes" target="_blank" className="text-[11px] font-semibold text-[#00a7b5] hover:underline">
                      Manage Resumes →
                    </Link>
                  </div>

                  {resumes.length === 0 ? (
                    <div className="border-2 border-dashed border-teal-200 rounded-xl p-4 text-center bg-teal-50/30">
                      <FileText size={28} className="text-[#00a7b5] mx-auto mb-1.5" />
                      <p className="text-xs text-slate-600 font-medium mb-2">Upload your resume to continue:</p>
                      <label className="btn btn-primary btn-sm inline-flex items-center gap-1.5 cursor-pointer">
                        <Upload size={13} /> {uploadingResume ? 'Uploading...' : 'Choose File (PDF/DOCX)'}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.txt"
                          className="hidden"
                          disabled={uploadingResume}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleQuickUpload(e.target.files[0]);
                          }}
                        />
                      </label>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {resumes.map((r) => (
                        <label
                          key={r.id}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer text-xs transition-all ${selectedResumeId === r.id
                            ? 'border-[#00a7b5] bg-teal-50/50 text-teal-900 font-bold'
                            : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                            }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name="selectedResume"
                              value={r.id}
                              checked={selectedResumeId === r.id}
                              onChange={() => setSelectedResumeId(r.id)}
                              className="text-[#00a7b5] focus:ring-[#00a7b5]"
                            />
                            <span className="truncate max-w-xs">{r.fileName || 'Resume'}</span>
                          </div>
                          {r.isDefault && (
                            <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-bold">
                              Default
                            </span>
                          )}
                        </label>
                      ))}
                    </div>
                  )}
                </div>

                {/* Cover letter */}
                <div className="mb-5">
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Cover Note <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    className="w-full text-xs rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500 p-3"
                    placeholder="Briefly highlight why you're a great fit for this position..."
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-2.5 justify-end pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="btn btn-light btn-sm text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitApplication}
                    disabled={submittingApply || !selectedResumeId}
                    className="btn btn-primary btn-sm text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {submittingApply ? (
                      <>
                        <Loader2 size={13} className="animate-spin" /> Submitting...
                      </>
                    ) : (
                      'Send Application'
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Nudge Interstitial Modal */}
      {showNudgeModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
            {/* Top Accent Gradient Header */}
            <div className="bg-gradient-to-r from-teal-700 via-teal-800 to-slate-900 p-6 text-white relative">
              <button
                type="button"
                onClick={() => setShowNudgeModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X size={18} />
              </button>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-amber-300 text-[11px] font-extrabold uppercase tracking-wider mb-2.5 backdrop-blur-xs border border-white/20">
                <Star size={12} className="fill-amber-300 text-amber-300" />
                Hiring Preference Tip
              </div>
              <h3 className="text-lg font-black text-white leading-tight">
                Stand Out to the Hiring Team
              </h3>
              <p className="text-xs text-teal-100/90 mt-1 leading-relaxed">
                Verified applicants receive up to <span className="font-extrabold text-white underline decoration-amber-400">3x more recruiter responses</span> compared to guest submissions.
              </p>
            </div>

            {/* Benefits Body */}
            <div className="p-6">
              <div className="space-y-3 mb-6 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-bold text-slate-900">Verified Candidate Badge:</span> Your profile is prioritized at the top of the recruiter's review pipeline.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-bold text-slate-900">Real-Time Application Tracking:</span> Get alerted the instant your resume is opened, shortlisted, or reviewed.
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-bold text-slate-900">1-Click Easy Apply:</span> Re-use your profile & resume across all verified tech jobs without re-entering details.
                  </div>
                </div>
              </div>

              {/* Primary Action: Sign In & Apply */}
              <button
                type="button"
                onClick={() => {
                  setShowNudgeModal(false);
                  navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
                }}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-700 hover:to-teal-600 text-white font-extrabold text-sm shadow-md shadow-teal-600/25 transition-all flex items-center justify-center gap-2 group cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
              >
                <ShieldCheck size={18} />
                <span>Sign In & Apply with Priority (Recommended)</span>
                <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="relative my-4 text-center">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200" /></div>
                <span className="relative bg-white px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider">or</span>
              </div>

              {/* Secondary Action: Continue as Guest */}
              <button
                type="button"
                onClick={() => {
                  setShowNudgeModal(false);
                  setShowGuestModal(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Zap size={14} className="text-amber-500" />
                <span>Continue as Guest Applicant</span>
                <ChevronRight size={13} />
              </button>
              <p className="text-[10px] text-center text-slate-400 mt-2">
                Basic contact details & resume upload without an account
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Guest Apply Modal */}
      {showGuestModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1">
                    <Zap size={11} className="fill-amber-600 text-amber-600" /> Quick Apply
                  </span>
                  <span className="text-xs text-slate-500">· {selectedJob.companyName}</span>
                </div>
                <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                  Apply for {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuestModal(false)}
                disabled={submittingGuest}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6">
              {guestSuccess ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
                    <CheckCircle size={36} />
                  </div>
                  <h4 className="text-lg font-black text-slate-900 mb-1">Application Submitted!</h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed mb-4">
                    Your application and resume have been forwarded directly to the hiring team at <span className="font-bold text-slate-800">{selectedJob.companyName}</span>. A confirmation has been sent to your email.
                  </p>
                  <div className="p-3 bg-teal-50 border border-teal-200 rounded-xl text-teal-900 text-xs text-left max-w-sm mx-auto">
                    <div className="font-bold mb-0.5">Want to track this application?</div>
                    <div className="text-[11px] text-teal-800">
                      You can create a free password anytime using <span className="font-semibold">{guestEmail}</span> to view your application status.
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitGuestApplication} className="space-y-4">
                  {guestError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                      <AlertCircle size={16} className="text-rose-600 shrink-0" />
                      <span>{guestError}</span>
                    </div>
                  )}

                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
                    />
                  </div>

                  {/* Email & Phone Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Phone Number <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        type="tel"
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder="+1 (555) 000-0000"
                        className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all"
                      />
                    </div>
                  </div>

                  {/* Resume File Upload */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Resume / CV (PDF or DOCX) <span className="text-rose-500">*</span>
                    </label>
                    <label
                      className={`w-full p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${guestFile
                        ? 'bg-teal-50/70 border-teal-400 text-teal-900'
                        : 'bg-slate-50 border-slate-200 hover:border-teal-400 hover:bg-slate-100/60'
                        }`}
                    >
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setGuestFile(e.target.files[0]);
                            setGuestError(null);
                          }
                        }}
                      />
                      {guestFile ? (
                        <div className="flex items-center gap-2.5">
                          <FileText size={20} className="text-teal-600 shrink-0" />
                          <div className="text-left min-w-0">
                            <div className="font-bold text-xs text-slate-900 truncate max-w-[260px]">{guestFile.name}</div>
                            <div className="text-[11px] text-teal-700">{(guestFile.size / 1024).toFixed(0)} KB · Ready to submit (click to replace)</div>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload size={22} className="text-slate-400 mb-1.5" />
                          <span className="text-xs font-bold text-slate-700">Click to upload your resume</span>
                          <span className="text-[10px] text-slate-400 mt-0.5">PDF or DOCX up to 10MB</span>
                        </>
                      )}
                    </label>
                  </div>

                  {/* Short Note / Cover Letter */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Note to Hiring Manager <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={guestCoverLetter}
                      onChange={(e) => setGuestCoverLetter(e.target.value)}
                      placeholder="Highlight your key achievements or why you're a great fit..."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 outline-none transition-all resize-y"
                    />
                  </div>

                  {/* Modal Footer Buttons */}
                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowGuestModal(false)}
                      disabled={submittingGuest}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingGuest}
                      className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {submittingGuest ? (
                        <>
                          <Loader2 size={14} className="animate-spin" /> Submitting Application...
                        </>
                      ) : (
                        <>
                          <Zap size={14} className="fill-amber-400 text-amber-400" />
                          <span>Submit Guest Application</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
