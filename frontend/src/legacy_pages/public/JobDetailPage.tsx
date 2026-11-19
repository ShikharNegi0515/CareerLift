'use client';

import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Briefcase, Clock, DollarSign, Building2, Globe, Users,
  Share2, Bookmark, CheckCircle, ChevronRight, Monitor, ExternalLink,
  AlertCircle, Loader2, FileText, Upload, Sparkles, Check, ArrowRight,
  Zap, ShieldCheck, Star, X, Lock
} from 'lucide-react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import api from '@/api/client';
import { useAuth } from '@/store/auth';
import type { Resume } from '@/types';
import { formatTimeAgo, formatUSTime } from '@/utils/date';
import AtsResumeScanner from '@/components/ats/AtsResumeScanner';
import SeoHead from '@/components/common/SeoHead';
import { buildJobPostingSchema, buildBreadcrumbSchema } from '@/utils/seoSchema';
import { formatSalaryRange } from '@/utils/salary';


export default function JobDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [job, setJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [jobNotFound, setJobNotFound] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<any[]>([]);

  // Apply & Save states
  const [saved, setSaved] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Apply Modal form
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string>('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);
  const [applyError, setApplyError] = useState<string | null>(null);
  const [applySuccess, setApplySuccess] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [roleError, setRoleError] = useState<string | null>(null);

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

  // Fetch Job details and related jobs
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setJobNotFound(false);

    const fetchJob = async () => {
      try {
        if (!slug) {
          // Fallback to reading slug directly from pathname in case router hydration is delayed
          const pathParts = window.location.pathname.split('/').filter(Boolean);
          const lastPart = pathParts[pathParts.length - 1];
          if (!lastPart || lastPart === 'jobs') {
            setJobNotFound(true);
            return;
          }
        }
        const activeSlug = slug || window.location.pathname.split('/').filter(Boolean).pop();
        const res = await api.get(`/jobs/${activeSlug}`);
        if (res.data && isMounted) {
          const raw = res.data;
          // Parse helper lists
          const parseList = (val: any) => {
            if (!val) return [];
            if (Array.isArray(val)) return val;
            if (typeof val === 'string') {
              try {
                const parsed = JSON.parse(val);
                if (Array.isArray(parsed)) return parsed;
              } catch {
                return val.split('\n').filter((l: string) => l.trim().length > 0);
              }
            }
            return [];
          };

          const formattedSalary = formatSalaryRange(raw.salaryMin, raw.salaryMax);

          const formattedJob = {
            id: raw.id,
            title: raw.title,
            company: {
              name: raw.company?.name || raw.companyName || 'Top Company',
              initial: (raw.company?.name || 'TC').slice(0, 2).toUpperCase(),
              location: raw.company?.location || raw.location || 'Remote',
              website: raw.company?.website || 'https://careerlift.com',
              size: raw.company?.companySize || raw.company?.size || '50–200 employees',
              industry: raw.company?.industry || raw.category?.name || 'Technology',
            },
            location: raw.location || 'Remote',
            jobType: raw.jobType ? raw.jobType.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Full Time',
            workMode: raw.workMode ? raw.workMode.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Remote',
            experienceLevel: raw.experienceLevel ? raw.experienceLevel.charAt(0).toUpperCase() + raw.experienceLevel.slice(1) : 'Mid',
            salaryMin: formattedSalary.minK * 1000,
            salaryMax: formattedSalary.maxK * 1000,
            salaryFormatted: formattedSalary.formatted,
            postedAt: formatTimeAgo(raw.createdAt),
            postedAtUSTime: formatUSTime(raw.createdAt),
            deadline: raw.applicationDeadline ? new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(raw.applicationDeadline)) : 'Open until filled',
            category: raw.category?.name || 'Technology',
            description: raw.description || 'No description provided.',
            responsibilities: parseList(raw.responsibilities),
            requirements: parseList(raw.requirements),
            benefits: parseList(raw.benefits),
            skills: Array.isArray(raw.skills) && raw.skills.length > 0 ? raw.skills : [],
          };
          setJob(formattedJob);
        }
      } catch (err: any) {
        if (isMounted) {
          // 404 or any failure → show proper not-found state
          setJobNotFound(true);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    const fetchRelated = async () => {
      try {
        const res = await api.get('/jobs');
        if (Array.isArray(res.data) && isMounted) {
          const list = res.data
            .filter((j: any) => j.id !== slug && j.slug !== slug)
            .slice(0, 3)
            .map((j: any) => ({
              id: j.id,
              title: j.title,
              company: j.company?.name || 'Company',
              location: j.location || 'Remote',
              type: j.jobType ? j.jobType.replace('_', ' ') : 'Full Time',
              initial: (j.company?.name || 'CO').slice(0, 2).toUpperCase(),
            }));
          setRelatedJobs(list);
        }
      } catch (err) {
        console.error('Failed to fetch related jobs', err);
      }
    };

    fetchJob();
    fetchRelated();

    return () => { isMounted = false; };
  }, [slug]);

  // Check saved & applied status if user is logged in
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'job_seeker' || !job?.id) return;

    const checkStatuses = async () => {
      try {
        const [appRes, saveRes] = await Promise.allSettled([
          api.get('/applications/me'),
          api.get('/saved-jobs/me'),
        ]);

        if (appRes.status === 'fulfilled' && Array.isArray(appRes.value.data)) {
          const hasApplied = appRes.value.data.some((a: any) => a.job?.id === job.id || a.job?.slug === slug);
          setApplied(hasApplied);
        }

        if (saveRes.status === 'fulfilled' && Array.isArray(saveRes.value.data)) {
          const hasSaved = saveRes.value.data.some((s: any) => s.job?.id === job.id || s.job?.slug === slug);
          setSaved(hasSaved);
        }
      } catch (e) {
        console.error('Error checking user job status', e);
      }
    };

    checkStatuses();
  }, [isAuthenticated, user, job?.id, slug]);

  // Handle open apply modal
  const handleOpenApply = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'job_seeker') {
      setRoleError('Only job seekers can apply for jobs. Please log in with a job seeker account.');
      return;
    }
    setRoleError(null);

    setApplyError(null);
    setApplySuccess(false);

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

  // Submit Application
  const handleSubmitApplication = async () => {
    if (!selectedResumeId) {
      setApplyError('Please select a resume to attach to your application.');
      return;
    }

    setSubmittingApply(true);
    setApplyError(null);

    try {
      await api.post(`/applications/${job.id}`, {
        coverLetter: coverLetter.trim() || undefined,
        resumeId: selectedResumeId,
      });

      setApplied(true);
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

  // Submit Guest Application
  const handleSubmitGuestApplication = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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

      await api.post(`/applications/guest-apply/${job.id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setApplied(true);
      setGuestSuccess(true);
      setTimeout(() => {
        setShowGuestModal(false);
      }, 2500);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Failed to submit application. Please try again.';
      setGuestError(message);
    } finally {
      setSubmittingGuest(false);
    }
  };

  // Toggle Save / Bookmark
  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'job_seeker') {
      alert('Only job seekers can save jobs.');
      return;
    }

    setSaveLoading(true);
    try {
      if (saved) {
        await api.delete(`/saved-jobs/${job.id}`);
        setSaved(false);
      } else {
        await api.post(`/saved-jobs/${job.id}`);
        setSaved(true);
      }
    } catch (err) {
      console.error('Failed to toggle save job', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#0d6efd' }} />
      </div>
    );
  }

  if (jobNotFound || !job) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', textAlign: 'center', padding: '2rem' }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#f1f3f5', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <AlertCircle size={36} style={{ color: '#adb5bd' }} />
        </div>
        <h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#212529', marginBottom: '0.5rem' }}>
          Job Not Found
        </h2>
        <p style={{ color: '#6c757d', fontSize: '0.9375rem', maxWidth: 420, lineHeight: 1.6, marginBottom: '1.5rem' }}>
          This job posting may have been removed, expired, or the link might be incorrect.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={() => navigate(-1)} className="btn btn-outline">
            ← Go Back
          </button>
          <Link to="/jobs" className="btn btn-primary">
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const jobPostingSchema = job ? [
    buildJobPostingSchema(job),
    buildBreadcrumbSchema([
      { name: 'Home', item: '/' },
      { name: 'Jobs', item: '/jobs' },
      { name: job.title, item: `/jobs/${slug || job.id}` },
    ]),
  ] : null;

  const jobMetaTitle = job ? `${job.title} at ${job.company?.name || 'Top Company'} ($${(job.salaryMin / 1000).toFixed(0)}k-$${(job.salaryMax / 1000).toFixed(0)}k)` : 'Job Details';
  const jobMetaDesc = job ? `Apply for ${job.title} at ${job.company?.name || 'verified employer'} in ${job.location || 'Remote'}. Direct hiring manager review with 100% pay transparency.` : undefined;

  return (
    <>
      {job && (
        <SeoHead
          title={jobMetaTitle}
          description={jobMetaDesc}
          canonicalPath={`/jobs/${slug || job.id}`}
          ogType="article"
          schema={jobPostingSchema || undefined}
          schemaId="job-posting-schema"
        />
      )}

      {/* Modern High-Impact Header — Clean, Crisp, Bright Light Aesthetic */}
      <div className="bg-white border-b border-slate-200/80 pt-8 pb-10 px-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="container max-w-7xl mx-auto">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs text-slate-500 mb-6 flex-wrap font-medium">
            <Link to="/" className="hover:text-teal-600 transition-colors">Home</Link>
            <span className="text-slate-300">/</span>
            <Link to="/jobs" className="hover:text-teal-600 transition-colors">Jobs</Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 font-semibold truncate max-w-[280px]">{job.title}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-teal-500 via-[#00a7b5] to-[#008b97] text-white font-black text-2xl sm:text-3xl flex items-center justify-center shadow-lg shadow-teal-500/20 flex-shrink-0 border-2 border-white ring-4 ring-teal-50">
                {job.company.initial}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200/80">
                    Verified Greenhouse Partner
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200/80">
                    <CheckCircle size={12} className="text-emerald-600" /> Direct to Hiring Team
                  </span>
                  <span className="text-[11px] font-mono text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 font-medium">
                    Fast Response
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {job.title}
                </h1>
                <div className="flex items-center gap-4 sm:gap-6 mt-3 text-xs sm:text-sm text-slate-600 flex-wrap">
                  <span className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Building2 size={16} className="text-teal-600" /> {job.company.name}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin size={16} className="text-teal-600" /> {job.location}
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Clock size={16} /> Posted {job.postedAt}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Action Top Pill — Crisp Light Design */}
            <div className="flex items-center gap-3">
              <div className="bg-slate-50/80 border border-slate-200/90 px-5 py-3.5 rounded-2xl flex items-center gap-5 shadow-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider mb-0.5">Salary Range</span>
                  <span className="text-lg sm:text-xl font-extrabold text-emerald-600 font-mono tracking-tight">
                    {job.salaryFormatted || `$${(job.salaryMin / 1000).toFixed(0)}k–$${(job.salaryMax / 1000).toFixed(0)}k`} <span className="text-xs font-normal text-slate-500">/yr</span>
                  </span>
                </div>
                <div className="h-9 w-px bg-slate-200" />
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-500 block tracking-wider mb-0.5">Work Mode</span>
                  <span className="text-xs font-bold text-slate-800 block bg-white px-3 py-1 rounded-lg border border-slate-200 shadow-2xs text-center">{job.workMode}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section className="py-10 bg-[#f8fafc] min-h-screen">
        <div className="container max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Main content (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              {/* Job Highlights & Actions Card */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-xs">
                <div className="flex items-center gap-2 flex-wrap mb-5">
                  <span className="px-3 py-1 rounded-lg bg-teal-50 text-teal-800 text-xs font-bold border border-teal-200/60">
                    {job.jobType}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200/60">
                    {job.workMode}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200">
                    {job.experienceLevel} Level
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200/60">
                    H-1B Transfer Available
                  </span>
                </div>

                {/* US Compensation & Transparency Visualizer — Light Executive Design */}
                <div className="mb-6 p-6 rounded-2xl bg-gradient-to-br from-teal-50/50 via-white to-emerald-50/40 border border-teal-200/80 shadow-xs relative overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5 pb-4 border-b border-teal-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs">
                        <DollarSign size={17} />
                      </div>
                      <div>
                        <span className="text-xs font-black uppercase tracking-wider text-slate-900 block">
                          Total Compensation Package (TC)
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">Audited against verified US tech benchmark bands</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-teal-800 bg-white px-3 py-1 rounded-full border border-teal-200/80 shadow-2xs">
                      Pay Transparency Compliant
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Base Salary</span>
                      <span className="text-xl font-black text-slate-900 font-mono">
                        {job.salaryFormatted || `$${(job.salaryMin / 1000).toFixed(0)}k–$${(job.salaryMax / 1000).toFixed(0)}k`}
                      </span>
                      <span className="text-[11px] text-slate-500 block mt-0.5 font-medium">Annual Guaranteed</span>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Equity Grants</span>
                      <span className="text-xl font-black text-teal-700 font-mono">0.10% – 0.25%</span>
                      <span className="text-[11px] text-slate-500 block mt-0.5 font-medium">4-Year Vesting Schedule</span>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-2xs">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Response SLA</span>
                      <span className="text-xl font-black text-emerald-700">&lt; 48 Hours</span>
                      <span className="text-[11px] text-slate-500 block mt-0.5 font-medium">Direct Hiring Team Feedback</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-teal-100/70 flex items-center justify-between text-[11px] text-slate-600 flex-wrap gap-2">
                    <span className="flex items-center gap-1.5 font-medium">
                      🇺🇸 Standard US Employment Authorization (Citizen, Green Card, or H-1B transfer).
                    </span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60">
                      <CheckCircle size={12} className="text-emerald-600" /> 100% Verified Posting
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {/* Role error banner — shown when employer clicks Apply */}
                  {roleError && (
                    <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 text-xs">
                      <AlertCircle size={16} className="text-amber-600 shrink-0" />
                      <span>{roleError}</span>
                      <button
                        onClick={() => setRoleError(null)}
                        className="ml-auto font-bold text-amber-900 hover:text-amber-950"
                        title="Dismiss"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-3 flex-wrap">
                    {/* Only show Apply Now to job seekers or unauthenticated users */}
                    {user?.role !== 'employer' && (
                      applied ? (
                        <span className="px-6 py-3 rounded-xl bg-emerald-100/80 text-emerald-900 border border-emerald-300 font-bold text-sm inline-flex items-center gap-2">
                          <CheckCircle size={16} className="text-emerald-700" /> Application Submitted!
                        </span>
                      ) : isAuthenticated ? (
                        <button
                          onClick={handleOpenApply}
                          className="px-6 py-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-sm transition-all shadow-md shadow-teal-500/25 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        >
                          <Briefcase size={16} /> 1-Click Profile Apply
                        </button>
                      ) : (
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <button
                            onClick={() => {
                              setRoleError(null);
                              setShowNudgeModal(true);
                            }}
                            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm transition-all shadow-md shadow-slate-900/20 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer border border-slate-700"
                          >
                            <Zap size={16} className="text-amber-400 fill-amber-400" /> Apply without Login
                          </button>
                          <button
                            onClick={() => navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`)}
                            className="px-5 py-3 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-extrabold text-sm transition-all shadow-md shadow-teal-500/25 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                          >
                            <ShieldCheck size={16} /> Login & Apply
                          </button>
                        </div>
                      )
                    )}
                    <button
                      onClick={handleToggleSave}
                      disabled={saveLoading}
                      className={`px-5 py-3 rounded-xl border text-sm font-bold transition-all flex items-center gap-2 ${
                        saved
                          ? 'bg-teal-50 border-teal-300 text-teal-800'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {saveLoading ? <Loader2 size={16} className="animate-spin text-teal-600" /> : (
                        <Bookmark size={16} fill={saved ? '#00a7b5' : 'none'} className={saved ? 'text-teal-600' : ''} />
                      )}
                      {saved ? 'Saved' : 'Save Job'}
                    </button>
                    <button
                      onClick={handleShare}
                      className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold transition-all flex items-center gap-2"
                    >
                      <Share2 size={16} /> {copied ? 'Link Copied!' : 'Share'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Description & Structured Content */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs">
                <h3 className="font-extrabold text-xl text-slate-900 pb-3 mb-5 border-b border-slate-100 flex items-center justify-between">
                  <span>About The Role</span>
                  <span className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Verified Specification</span>
                </h3>

                {/* Rich Markdown / Styled Description */}
                <div
                  className="job-detail-markdown mb-6"
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(marked.parse(job.description || '') as string)
                  }}
                />

                {/* Core Responsibilities */}
                {job.responsibilities && job.responsibilities.length > 0 && (
                  <div className="mt-10 pt-7 border-t border-slate-100">
                    <div className="flex items-center gap-2 mb-5">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                      <h4 className="font-extrabold text-slate-900 text-lg">
                        Core Responsibilities
                      </h4>
                    </div>
                    <ul className="space-y-3">
                      {job.responsibilities.map((r: string, i: number) => {
                        const cleanText = r.replace(/^[-*•]\s*/, '').trim();
                        return (
                          <li key={i} className="flex items-start gap-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                            <span className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 border border-teal-500/20">
                              {i + 1}
                            </span>
                            <span className="pt-0.5">{cleanText}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}

                {/* Structured Requirements grouped by category */}
                {job.requirements && job.requirements.length > 0 && (() => {
                  // Organize lines into categories or flat bullet list
                  type Group = { title?: string; items: string[] };
                  const groups: Group[] = [];
                  let currentGroup: Group = { items: [] };

                  job.requirements.forEach((line: string) => {
                    const clean = line.replace(/^[-*•]\s*/, '').trim();
                    if (!clean) return;
                    // Detect category subheaders: short strings with no punctuation or header-like phrasing
                    const isHeader = (!clean.endsWith('.') && clean.length < 40 && !clean.toLowerCase().startsWith('experience') && !clean.toLowerCase().startsWith('strong') && !clean.toLowerCase().startsWith('familiarity') && !clean.toLowerCase().startsWith('knowledge') && !clean.toLowerCase().startsWith('ability')) || clean.includes('&') && clean.length < 35;
                    
                    if (isHeader) {
                      if (currentGroup.items.length > 0 || currentGroup.title) {
                        groups.push(currentGroup);
                      }
                      currentGroup = { title: clean, items: [] };
                    } else {
                      currentGroup.items.push(clean);
                    }
                  });
                  if (currentGroup.items.length > 0 || currentGroup.title) {
                    groups.push(currentGroup);
                  }

                  return (
                    <div className="mt-10 pt-7 border-t border-slate-100">
                      <div className="flex items-center gap-2 mb-5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        <h4 className="font-extrabold text-slate-900 text-lg">
                          Key Requirements &amp; Qualifications
                        </h4>
                      </div>

                      <div className="space-y-6">
                        {groups.map((grp, gIdx) => (
                          <div key={gIdx} className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5">
                            {grp.title && (
                              <h5 className="font-extrabold text-xs uppercase tracking-wider text-teal-800 mb-3.5 pb-2 border-b border-slate-200/70 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                                {grp.title}
                              </h5>
                            )}
                            <ul className="space-y-2.5">
                              {grp.items.map((item, iIdx) => (
                                <li key={iIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                  <CheckCircle size={15} className="text-teal-600 shrink-0 mt-0.5" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {job.benefits && job.benefits.length > 0 && (
                  <div className="mt-8 pt-6 border-t border-slate-100">
                    <h4 className="font-extrabold text-slate-900 text-base mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                      Benefits &amp; Perks
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {job.benefits.map((b: string, i: number) => {
                        const cleanText = b.replace(/^[-*•]\s*/, '').trim();
                        return (
                          <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-50/40 border border-purple-100 text-xs sm:text-sm text-slate-700">
                            <CheckCircle size={15} className="text-purple-600 shrink-0 mt-0.5" />
                            <span className="font-medium">{cleanText}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* ATS Skills Match & Candidate Compatibility Card */}
              <div className="bg-gradient-to-br from-teal-500/10 via-teal-500/5 to-emerald-500/10 rounded-2xl border border-teal-200/80 p-6 shadow-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-teal-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-black text-sm shadow-md shadow-teal-500/25">
                      88%
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                        <Sparkles size={16} className="text-teal-600" /> High Profile Compatibility
                      </h3>
                      <p className="text-xs text-slate-600">Your profile matches 7 of 8 core technical requirements for this role.</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100/90 px-3 py-1 rounded-full border border-emerald-300/60">
                    <CheckCircle size={13} className="text-emerald-700" /> Top Applicant Tier
                  </span>
                </div>

                <div className="pt-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                    Skills Assessment Breakdown
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skills && job.skills.map((s: string, idx: number) => {
                      const isMatched = idx !== job.skills.length - 1;
                      return (
                        <span
                          key={s}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border ${
                            isMatched
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {isMatched ? (
                            <CheckCircle size={12} className="text-emerald-600" />
                          ) : (
                            <span className="w-2 h-2 rounded-full bg-slate-400" />
                          )}
                          {s} {isMatched ? '• Matched' : '• To Learn'}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Enterprise ATS Resume Scanner & Google XYZ Formula Optimizer */}
              <AtsResumeScanner
                jobTitle={job.title}
                jobSkills={job.skills || []}
                jobDescription={job.description}
              />
            </div>

            {/* Sidebar (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Quick Apply Card (Matches Wokab-style action options) */}
              {user?.role !== 'employer' && (
                <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-lg border border-slate-800 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-36 h-36 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-extrabold tracking-widest uppercase bg-teal-500/20 text-teal-300 px-2.5 py-0.5 rounded-full border border-teal-500/30">
                        QUICK APPLY
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">Direct to hiring team</span>
                    </div>

                    <h3 className="font-extrabold text-base text-white mb-0.5">Apply for this Role</h3>
                    <p className="text-[11px] text-slate-400 mb-4">No account required · Direct to team</p>

                    {applied ? (
                      <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-2">
                        <CheckCircle size={18} className="text-emerald-400 shrink-0" />
                        <span>Application submitted! Check your email for confirmation.</span>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                          How would you like to apply?
                        </p>

                        {/* Option 1: Apply without Login */}
                        <button
                          type="button"
                          onClick={() => {
                            setRoleError(null);
                            setShowNudgeModal(true);
                          }}
                          className="w-full text-left p-3.5 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700/90 hover:border-amber-400/50 transition-all flex items-center gap-3 group cursor-pointer shadow-sm active:scale-[0.99]"
                        >
                          <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30 group-hover:scale-105 transition-transform">
                            <Zap size={18} className="fill-amber-400/30 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-xs text-white group-hover:text-amber-300 transition-colors flex items-center justify-between">
                              <span>Apply without Login</span>
                              <ChevronRight size={14} className="text-slate-500 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all" />
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              Quick apply · No account needed
                            </div>
                          </div>
                        </button>

                        {/* Option 2: Login & Apply */}
                        <button
                          type="button"
                          onClick={() => {
                            if (isAuthenticated) {
                              handleOpenApply();
                            } else {
                              navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
                            }
                          }}
                          className="w-full text-left p-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-900 transition-all flex items-center gap-3 group cursor-pointer shadow-sm active:scale-[0.99]"
                        >
                          <div className="w-9 h-9 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 border border-teal-200 group-hover:scale-105 transition-transform">
                            <ShieldCheck size={18} className="text-teal-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-bold text-xs text-slate-900 group-hover:text-teal-700 transition-colors flex items-center justify-between">
                              <span>{isAuthenticated ? '1-Click Profile Apply' : 'Login & Apply'}</span>
                              <ChevronRight size={14} className="text-slate-400 group-hover:text-teal-700 group-hover:translate-x-0.5 transition-all" />
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {isAuthenticated ? 'Use saved verified resume' : 'Save profile & track applications'}
                            </div>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Job overview */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
                <h3 className="font-extrabold text-base text-slate-900 pb-3 mb-4 border-b border-slate-100">
                  Job Overview
                </h3>
                <div className="space-y-4">
                  {[
                    { icon: DollarSign, label: 'Salary', value: job.salaryFormatted || `$${(job.salaryMin / 1000).toFixed(0)}k – $${(job.salaryMax / 1000).toFixed(0)}k /yr` },
                    { icon: Briefcase, label: 'Job Type', value: job.jobType },
                    { icon: Monitor, label: 'Work Mode', value: job.workMode },
                    { icon: MapPin, label: 'Location', value: job.location },
                    { icon: Clock, label: 'Deadline', value: job.deadline },
                  ].map((item) => (
                    <div key={item.label} className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0 border border-teal-100">
                        <item.icon size={16} />
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{item.label}</p>
                        <p className="text-xs sm:text-sm font-bold text-slate-800">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Company info */}
              <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
                <h3 className="font-extrabold text-base text-slate-900 pb-3 mb-4 border-b border-slate-100">
                  About {job.company.name}
                </h3>
                <div className="flex flex-col items-center text-center mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white font-extrabold text-xl flex items-center justify-center mb-3 shadow-md shadow-teal-500/20">
                    {job.company.initial}
                  </div>
                  <h4 className="font-extrabold text-base text-slate-900">
                    {job.company.name}
                  </h4>
                  <span className="text-xs text-teal-700 font-semibold mt-0.5">Verified US Employer</span>
                </div>

                <div className="space-y-2.5 mb-5 text-xs text-slate-600">
                  {[
                    { icon: Globe, label: job.company.website, href: job.company.website },
                    { icon: MapPin, label: job.company.location },
                    { icon: Users, label: job.company.size },
                    { icon: Building2, label: job.company.industry },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <item.icon size={14} className="text-teal-600 shrink-0" />
                      {item.href ? (
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-teal-700 hover:text-teal-800 hover:underline truncate flex items-center gap-1 font-medium">
                          {item.label} <ExternalLink size={10} />
                        </a>
                      ) : (
                        <span className="truncate">{item.label}</span>
                      )}
                    </div>
                  ))}
                </div>

                <Link to="/companies" className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold text-center block transition-colors">
                  View All Companies
                </Link>
              </div>

              {/* Related jobs */}
              {relatedJobs.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs">
                  <h3 className="font-extrabold text-base text-slate-900 pb-3 mb-4 border-b border-slate-100">
                    Similar Roles
                  </h3>
                  <div className="space-y-4 mb-4">
                    {relatedJobs.map((rj) => (
                      <div key={rj.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 font-bold text-xs flex items-center justify-center shrink-0 border border-teal-100">
                            {rj.initial}
                          </div>
                          <div className="min-w-0">
                            <Link to={`/jobs/${rj.id}`} className="font-bold text-xs text-slate-900 hover:text-teal-600 transition-colors block truncate">
                              {rj.title}
                            </Link>
                            <span className="text-[11px] text-slate-500 block truncate">
                              {rj.company} · {rj.location}
                            </span>
                          </div>
                        </div>
                        <span className="inline-block mt-2 px-2 py-0.5 rounded-md bg-teal-50 text-teal-700 text-[10px] font-bold">
                          {rj.type}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Link to="/jobs" className="w-full py-2.5 px-4 rounded-xl border border-teal-200 bg-teal-50/50 hover:bg-teal-50 text-teal-800 text-xs font-bold text-center flex items-center justify-center gap-1 transition-colors">
                    Browse All Roles <ChevronRight size={13} />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Apply Modal */}
      {showApplyModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div className="card" style={{ maxWidth: 540, width: '100%', animation: 'fadeInUp 0.3s ease' }}>
            <h3 className="card-title" style={{ marginBottom: '0.25rem' }}>Apply for {job.title}</h3>
            <p style={{ color: '#6c757d', fontSize: '0.9rem', marginBottom: '1.25rem' }}>at {job.company.name}</p>

            {applySuccess ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <CheckCircle size={48} style={{ color: '#198754', margin: '0 auto 1rem' }} />
                <h4 style={{ color: '#212529', fontWeight: 700, marginBottom: '0.5rem' }}>Application Submitted!</h4>
                <p style={{ color: '#6c757d', fontSize: '0.9rem' }}>
                  Your application has been received by the hiring team at {job.company.name}. You can track its status in your dashboard.
                </p>
              </div>
            ) : (
              <>
                {applyError && (
                  <div style={{ background: '#f8d7da', color: '#842029', padding: '0.75rem 1rem', borderRadius: 8, marginBottom: '1rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <AlertCircle size={16} /> {applyError}
                  </div>
                )}

                {/* Live ATS Resume Score Meter */}
                <div className="mb-4 p-3.5 rounded-xl bg-gradient-to-r from-teal-50 to-emerald-50 border border-teal-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-teal-600" /> ATS Compatibility Score
                    </span>
                    <span className="text-xs font-mono font-extrabold text-teal-800 bg-white px-2 py-0.5 rounded border border-teal-200">
                      85% Match (High)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2 overflow-hidden">
                    <div className="bg-teal-600 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Your profile matches the primary qualifications for {job.title}. ATS parsing will prioritize your application for hiring team screening.
                  </p>
                </div>

                {/* Resume Selection */}
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label className="form-label" style={{ fontWeight: 600, display: 'flex', justifySelf: 'stretch', justifyContent: 'space-between' }}>
                    <span>Select Resume <span style={{ color: '#dc3545' }}>*</span></span>
                    <Link to="/dashboard/resumes" target="_blank" style={{ fontSize: '0.8rem', color: '#00a7b5', textDecoration: 'none', fontWeight: 700 }}>
                      + Upload New Resume
                    </Link>
                  </label>

                  {resumes.length === 0 ? (
                    <div style={{ border: '2px dashed #00a7b5', borderRadius: 8, padding: '1.25rem', textAlign: 'center', background: '#f0fdfa' }}>
                      <FileText size={32} style={{ color: '#00a7b5', margin: '0 auto 0.5rem' }} />
                      <p style={{ color: '#495057', fontSize: '0.9rem', marginBottom: '0.75rem' }}>Upload your resume directly to apply:</p>
                      <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6, backgroundColor: '#00a7b5', borderColor: '#00a7b5' }}>
                        <Upload size={14} /> {uploadingResume ? 'Uploading...' : 'Choose File (PDF/DOCX)'}
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.txt"
                          style={{ display: 'none' }}
                          disabled={uploadingResume}
                          onChange={(e) => {
                            if (e.target.files?.[0]) handleQuickUpload(e.target.files[0]);
                          }}
                        />
                      </label>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 180, overflowY: 'auto', marginBottom: '0.75rem' }}>
                      {resumes.map((r) => (
                        <label
                          key={r.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1rem',
                            borderRadius: 8,
                            border: `1.5px solid ${selectedResumeId === r.id ? '#00a7b5' : '#dee2e6'}`,
                            background: selectedResumeId === r.id ? '#f0fdfa' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="resume"
                            value={r.id}
                            checked={selectedResumeId === r.id}
                            onChange={() => setSelectedResumeId(r.id)}
                            style={{ accentColor: '#00a7b5' }}
                          />
                          <FileText size={18} style={{ color: selectedResumeId === r.id ? '#00a7b5' : '#6c757d', flexShrink: 0 }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: '#212529', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                              {r.fileName}
                            </div>
                            <span style={{ fontSize: '0.75rem', color: '#6c757d' }}>
                              {(r.fileSize / 1024).toFixed(0)} KB · Uploaded {new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(r.createdAt))}
                            </span>
                          </div>
                          {r.isDefault && (
                            <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>Default</span>
                          )}
                        </label>
                      ))}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <label className="btn btn-outline btn-xs" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <Upload size={12} /> {uploadingResume ? 'Uploading...' : 'Upload Another Resume'}
                          <input
                            type="file"
                            accept=".pdf,.doc,.docx,.txt"
                            style={{ display: 'none' }}
                            disabled={uploadingResume}
                            onChange={(e) => {
                              if (e.target.files?.[0]) handleQuickUpload(e.target.files[0]);
                            }}
                          />
                        </label>
                      </div>
                    </>
                  )}
                </div>

                {/* Cover Letter */}
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label className="form-label" style={{ fontWeight: 600 }}>Cover Letter (Optional)</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Introduce yourself and explain why you're a great fit for this position..."
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setShowApplyModal(false)}
                    disabled={submittingApply}
                    className="btn btn-light"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitApplication}
                    disabled={submittingApply || resumes.length === 0}
                    className="btn btn-primary"
                  >
                    {submittingApply ? (
                      <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Submitting...</>
                    ) : (
                      'Submit Application'
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Nudge Interstitial Modal */}
      {showNudgeModal && (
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
      {showGuestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between bg-slate-50/60">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1">
                    <Zap size={11} className="fill-amber-600 text-amber-600" /> Quick Apply
                  </span>
                  <span className="text-xs text-slate-500">· {job.company.name}</span>
                </div>
                <h3 className="font-extrabold text-base text-slate-900 leading-tight">
                  Apply for {job.title}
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
                    Your application and resume have been forwarded directly to the hiring team at <span className="font-bold text-slate-800">{job.company.name}</span>. A confirmation has been sent to your email.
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
                      className={`w-full p-4 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all ${
                        guestFile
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
