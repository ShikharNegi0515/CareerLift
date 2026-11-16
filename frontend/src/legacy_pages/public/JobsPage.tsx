'use client';

import { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search, MapPin, Briefcase, Building2, ChevronLeft, ChevronRight,
  SlidersHorizontal, Clock, DollarSign, Bookmark, Sparkles, Zap, Flame, X,
  CheckCircle, AlertCircle, Loader2, FileText, Upload, LayoutGrid, List,
  ShieldCheck, ArrowUpRight
} from 'lucide-react';
import type { Resume } from '@/types';
import api from '../../api/client';
import { useAuth } from '@/store/auth';
import { formatTimeAgo, formatUSTime } from '@/utils/date';
import SeoHead from '@/components/common/SeoHead';
import { buildBreadcrumbSchema } from '@/utils/seoSchema';
import { formatSalaryRange } from '@/utils/salary';

const PAGE_SIZE = 8;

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
    return {
      ...j,
      companyName: j.company?.name || j.companyName || 'Company',
      companyInitial: (j.company?.name || j.companyName || 'CO').slice(0, 2).toUpperCase(),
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

  // Load user applications
  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'job_seeker') return;
    api.get('/applications/me')
      .then(res => {
        if (Array.isArray(res.data)) {
          setAppliedJobIds(new Set(res.data.map((a: any) => a.job?.id).filter(Boolean)));
        }
      })
      .catch(() => {});
  }, [isAuthenticated, user]);

  const handleOpenApply = async (jobToApply: any) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setSelectedJob(jobToApply);
    setApplyError(null);
    setApplySuccess(false);

    if (user?.role !== 'job_seeker') {
      setApplyError('You are currently logged in as an Employer. Applications can only be submitted from Job Seeker accounts.');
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
      .catch(() => {});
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
      <div className="bg-[#0b1320] border-b border-slate-800/80 py-10 px-4 text-white">
        <div className="container max-w-7xl mx-auto">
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
            className="grid grid-cols-1 md:grid-cols-4 gap-2 md:gap-0 bg-white p-2 rounded-2xl shadow-xl shadow-black/30 md:divide-x divide-slate-100 items-center"
          >
            <div className="relative flex items-center">
              <Search size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-medium py-3 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400"
                placeholder="Role, tech stack (React, Go, ML)..."
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value); setPage(1); }}
              />
            </div>
            <div className="relative flex items-center">
              <MapPin size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-medium py-3 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400"
                placeholder="San Francisco, NYC, or Remote..."
                value={location}
                onChange={(e) => { setLocation(e.target.value); setPage(1); }}
              />
            </div>
            <div className="relative flex items-center">
              <Briefcase size={18} className="absolute left-3.5 text-slate-400 pointer-events-none" />
              <input
                className="w-full bg-transparent text-slate-900 text-sm font-medium py-3 pl-11 pr-3 border-0 outline-none focus:outline-none placeholder:text-slate-400"
                placeholder="Level (Senior, Staff, Lead)..."
                value={experienceText}
                onChange={(e) => { setExperienceText(e.target.value); setPage(1); }}
              />
            </div>
            <div className="p-1">
              <button
                type="submit"
                className="w-full py-3 px-5 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-sm transition-all shadow-md shadow-teal-500/25 flex items-center justify-center gap-2"
              >
                <Search size={16} />
                Search US Roles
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
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    isActive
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
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      viewMode === 'split'
                        ? 'bg-teal-50 text-teal-800 shadow-2xs font-extrabold'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <LayoutGrid size={13} />
                    <span>Split View</span>
                  </button>
                  <button
                    onClick={() => setViewMode('dense')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      viewMode === 'dense'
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
                              onClick={() => handleOpenApply(job)}
                              className="px-4 py-2 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-xs transition-all shadow-sm shadow-teal-500/20"
                            >
                              1-Click Apply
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

                  return (
                    <div
                      key={job.id}
                      onClick={() => setSelectedJob(job)}
                      className={`job-card-lift bg-white rounded-2xl p-4 md:p-5 border cursor-pointer relative transition-all duration-150 ${
                        isSelected
                          ? 'border-[#00a7b5] shadow-lg shadow-teal-500/10 ring-2 ring-[#00a7b5]/20 -translate-y-0.5'
                          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-xs'
                      }`}
                    >
                      {job.isFeatured && (
                        <span className="absolute top-4 right-4 text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Flame size={11} className="text-amber-500 fill-amber-500" /> Featured
                        </span>
                      )}

                      <div className="flex gap-3.5 items-start">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center font-extrabold text-sm flex-shrink-0 shadow-sm shadow-teal-500/20">
                          {job.companyInitial}
                        </div>
                        <div className="flex-1 min-w-0 pr-12">
                          <h3 className="font-extrabold text-sm text-slate-900 group-hover:text-[#00a7b5] transition-colors truncate">
                            {job.title}
                          </h3>
                          <p className="text-xs font-semibold text-slate-600 mt-0.5 truncate">
                            {job.companyName}
                          </p>

                          <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500 flex-wrap">
                            <span className="flex items-center gap-1">
                              <MapPin size={12} className="text-slate-400" /> {job.location || 'Remote (US)'}
                            </span>
                            <span className="flex items-center gap-1 font-mono font-bold text-slate-900 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <DollarSign size={11} className="text-emerald-600" /> {job.salaryFormatted || `$${(job.salaryMin / 1000).toFixed(0)}k–$${(job.salaryMax / 1000).toFixed(0)}k`} <span className="font-sans font-normal text-slate-400 text-[10px]">/yr</span>
                            </span>
                            <span className="flex items-center gap-1 text-slate-400">
                              <Clock size={12} /> {job.postedLabel}
                            </span>
                          </div>

                          <div className="flex gap-1.5 mt-3 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 text-[10px] font-bold border border-teal-200/60">
                              {job.jobTypeLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200/60">
                              {job.workModeLabel}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[10px] font-medium border border-purple-200/50">
                              H-1B Sponsor
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-semibold">
                              {job.expLabel}
                            </span>
                          </div>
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
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                        p === page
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
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#00a7b5] to-[#008b97] text-white font-black text-base flex items-center justify-center shadow-md shadow-teal-500/20 flex-shrink-0">
                        {selectedJob.companyInitial}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">{selectedJob.companyName}</p>
                        <h2 className="text-base font-extrabold text-slate-900 leading-tight mt-0.5">{selectedJob.title}</h2>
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
                  <div className="flex items-center gap-2 mb-5">
                    {appliedJobIds.has(selectedJob.id) ? (
                      <span className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300/80 text-xs font-bold flex items-center justify-center gap-1.5">
                        <CheckCircle size={15} className="text-emerald-600" /> Applied!
                      </span>
                    ) : (
                      <button
                        onClick={() => handleOpenApply(selectedJob)}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white text-xs font-extrabold shadow-md shadow-teal-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.01] active:scale-[0.98]"
                      >
                        <Zap size={14} /> Easy Apply
                      </button>
                    )}
                    <Link
                      to={`/jobs/${selectedJob.id}`}
                      className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-colors"
                      title="View Full Spec Page"
                    >
                      <ChevronRight size={16} />
                    </Link>
                    {isAuthenticated && user?.role === 'job_seeker' && (
                      <button
                        onClick={(e) => handleToggleSave(e, selectedJob.id)}
                        className={`p-2.5 rounded-xl border transition-colors ${
                          savedIds.has(selectedJob.id)
                            ? 'bg-teal-50 border-teal-300 text-teal-800'
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                        title={savedIds.has(selectedJob.id) ? 'Unsave' : 'Save for later'}
                      >
                        <Bookmark size={16} fill={savedIds.has(selectedJob.id) ? '#00a7b5' : 'none'} className={savedIds.has(selectedJob.id) ? 'text-teal-600' : ''} />
                      </button>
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
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer text-xs transition-all ${
                            selectedResumeId === r.id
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
    </>
  );
}
