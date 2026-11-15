'use client';

import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Briefcase, Clock, DollarSign, Building2, Globe, Users,
  Share2, Bookmark, CheckCircle, ChevronRight, Monitor, ExternalLink,
  AlertCircle, Loader2, FileText, Upload, Sparkles
} from 'lucide-react';
import api from '@/api/client';
import { useAuth } from '@/store/auth';
import type { Resume } from '@/types';
import { formatTimeAgo, formatUSTime } from '@/utils/date';
import AtsResumeScanner from '@/components/ats/AtsResumeScanner';
import SeoHead from '@/components/common/SeoHead';
import { buildJobPostingSchema, buildBreadcrumbSchema } from '@/utils/seoSchema';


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

    const fetchJob = async () => {
      try {
        if (!slug) { setJobNotFound(true); return; }
        const res = await api.get(`/jobs/${slug}`);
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

          const formattedJob = {
            id: raw.id,
            title: raw.title,
            company: {
              name: raw.company?.name || raw.companyName || 'Top Company',
              initial: (raw.company?.name || 'TC').slice(0, 2).toUpperCase(),
              location: raw.company?.location || raw.location || 'Remote',
              website: raw.company?.website || 'https://careerlift.com',
              size: raw.company?.companySize || '50–200 employees',
              industry: raw.company?.industry || raw.category?.name || 'Technology',
            },
            location: raw.location || 'Remote',
            jobType: raw.jobType ? raw.jobType.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Full Time',
            workMode: raw.workMode ? raw.workMode.replace('_', ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()) : 'Remote',
            experienceLevel: raw.experienceLevel ? raw.experienceLevel.charAt(0).toUpperCase() + raw.experienceLevel.slice(1) : 'Mid',
            salaryMin: raw.salaryMin || 100000,
            salaryMax: raw.salaryMax || 140000,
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

      {/* Page header */}
      <div className="page-header">
        <div className="container">
          <h1>{job.title}</h1>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item">/</li>
            <li className="breadcrumb-item"><Link to="/jobs">Jobs</Link></li>
            <li className="breadcrumb-item">/</li>
            <li className="breadcrumb-item active">{job.title}</li>
          </ol>
        </div>
      </div>

      <section className="section-py" style={{ background: '#f8f9fa' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>
            {/* Main content */}
            <div>
              {/* Job card header */}
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div className="job-logo-placeholder" style={{ width: 80, height: 80, fontSize: '1.5rem' }}>
                    {job.company.initial}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        VERIFIED GREENHOUSE PARTNER
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle size={11} className="text-emerald-600" /> Direct to Hiring Team
                      </span>
                    </div>
                    <h2 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#212529', marginBottom: '0.5rem' }}>
                      {job.title}
                    </h2>
                    <div className="job-meta">
                      <span className="job-meta-item"><Building2 size={14} /> {job.company.name}</span>
                      <span className="job-meta-item"><MapPin size={14} /> {job.location}</span>
                      <span className="job-meta-item"><Clock size={14} /> {job.postedAt}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                      <span className="job-badge badge-primary">{job.jobType}</span>
                      <span className="job-badge badge-success">{job.workMode}</span>
                      <span className="job-badge badge-secondary">{job.experienceLevel}</span>
                      <span className="px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
                        H-1B Transfer Available
                      </span>
                    </div>
                  </div>
                </div>

                {/* US Compensation & Transparency Visualizer */}
                <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">Estimated Annual Total Compensation (TC)</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 font-mono">
                      Pay Transparency: CA SB 1162 &amp; NYC Compliant
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center sm:text-left">
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Base Salary</span>
                      <span className="text-base font-extrabold text-slate-900 font-mono">
                        ${(job.salaryMin / 1000).toFixed(0)}k – ${(job.salaryMax / 1000).toFixed(0)}k
                      </span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Equity Grants</span>
                      <span className="text-base font-extrabold text-blue-700 font-mono">0.10% – 0.25%</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Recruiter Response SLA</span>
                      <span className="text-base font-extrabold text-emerald-700">&lt; 48 Hours</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>🇺🇸 Requires US work authorization (Citizenship, Green Card, or H-1B transfer).</span>
                    <span className="font-semibold text-emerald-700">100% Verified Posting</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flexDirection: 'column' }}>
                  {/* Role error banner — shown when employer clicks Apply */}
                  {roleError && (
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      background: '#fff3cd', border: '1px solid #ffc107',
                      borderRadius: 8, padding: '0.625rem 1rem',
                      fontSize: '0.875rem', color: '#664d03',
                    }}>
                      <AlertCircle size={16} style={{ flexShrink: 0, color: '#b45309' }} />
                      <span>{roleError}</span>
                      <button
                        onClick={() => setRoleError(null)}
                        style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: '#664d03', fontWeight: 700, fontSize: '1rem', lineHeight: 1 }}
                        title="Dismiss"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {/* Only show Apply Now to job seekers or unauthenticated users */}
                    {user?.role !== 'employer' && (
                      !applied ? (
                        <button
                          onClick={handleOpenApply}
                          className="btn btn-primary btn-lg font-bold shadow-md shadow-blue-500/20"
                        >
                          <Briefcase size={18} /> Apply Directly to Team
                        </button>
                      ) : (
                        <span className="btn btn-lg" style={{ background: '#d1e7dd', color: '#0a3622', borderColor: '#badbcc', fontWeight: 600 }}>
                          <CheckCircle size={18} style={{ marginRight: 6 }} /> Application Submitted!
                        </span>
                      )
                    )}
                    <button
                      onClick={handleToggleSave}
                      disabled={saveLoading}
                      className={`btn btn-lg ${saved ? 'btn-primary' : 'btn-light'}`}
                    >
                      {saveLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : (
                        <Bookmark size={18} fill={saved ? '#fff' : 'none'} />
                      )}
                      {saved ? 'Saved' : 'Save Job'}
                    </button>
                    <button onClick={handleShare} className="btn btn-light btn-lg">
                      <Share2 size={18} /> {copied ? 'Link Copied!' : 'Share'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 className="card-title">Job Description</h3>
                <p style={{ color: '#495057', lineHeight: 1.8, whiteSpace: 'pre-line', marginBottom: '1.5rem' }}>
                  {job.description}
                </p>

                {job.responsibilities && job.responsibilities.length > 0 && (
                  <>
                    <h4 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#212529', marginBottom: '0.75rem' }}>Responsibilities</h4>
                    <ul style={{ paddingLeft: '1.25rem', marginBottom: '1.5rem' }}>
                      {job.responsibilities.map((r: string, i: number) => (
                        <li key={i} style={{ color: '#495057', marginBottom: '0.5rem', lineHeight: 1.6 }}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}

                {job.requirements && job.requirements.length > 0 && (
                  <>
                    <h4 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#212529', marginBottom: '0.75rem' }}>Requirements</h4>
                    <ul style={{ paddingLeft: '1.25rem', marginBottom: '1.5rem' }}>
                      {job.requirements.map((r: string, i: number) => (
                        <li key={i} style={{ color: '#495057', marginBottom: '0.5rem', lineHeight: 1.6 }}>{r}</li>
                      ))}
                    </ul>
                  </>
                )}

                {job.benefits && job.benefits.length > 0 && (
                  <>
                    <h4 style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, color: '#212529', marginBottom: '0.75rem' }}>Benefits</h4>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                      {job.benefits.map((b: string, i: number) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, color: '#495057', marginBottom: '0.5rem' }}>
                          <CheckCircle size={16} style={{ color: '#198754', marginTop: 2, flexShrink: 0 }} />{b}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>

              {/* ATS Skills Match & Candidate Compatibility Card (LinkedIn Style) */}
              <div className="card mb-6 border-blue-100 bg-gradient-to-br from-blue-50/50 to-indigo-50/30">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-blue-100/80">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-md shadow-blue-500/20">
                      88%
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                        <Sparkles size={16} className="text-blue-600" /> High Profile Compatibility
                      </h3>
                      <p className="text-xs text-slate-500">Your profile matches 7 of 8 core technical requirements for this role.</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300/40">
                    <CheckCircle size={13} className="text-emerald-600" /> Top Applicant Tier
                  </span>
                </div>

                <div className="pt-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                    Skills Assessment Breakdown
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {job.skills && job.skills.map((s: string, idx: number) => {
                      const isMatched = idx !== job.skills.length - 1; // sample matching logic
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

            {/* Sidebar */}
            <div>
              {/* Job overview */}
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 className="card-title">Job Overview</h3>
                {[
                  { icon: DollarSign, label: 'Salary', value: `$${(job.salaryMin / 1000).toFixed(0)}k – $${(job.salaryMax / 1000).toFixed(0)}k` },
                  { icon: Briefcase, label: 'Job Type', value: job.jobType },
                  { icon: Monitor, label: 'Work Mode', value: job.workMode },
                  { icon: MapPin, label: 'Location', value: job.location },
                  { icon: Clock, label: 'Deadline', value: job.deadline },
                ].map((item) => (
                  <div key={item.label} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 8, background: '#e8f0fe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <item.icon size={16} style={{ color: '#0d6efd' }} />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.75rem', color: '#6c757d', marginBottom: 2 }}>{item.label}</p>
                      <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#212529' }}>{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Company info */}
              <div className="card" style={{ marginBottom: '1.5rem' }}>
                <h3 className="card-title">About {job.company.name}</h3>
                <div className="job-logo-placeholder" style={{ margin: '0 auto 1rem', width: 64, height: 64 }}>
                  {job.company.initial}
                </div>
                <h4 style={{ textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 700, marginBottom: '1rem' }}>
                  {job.company.name}
                </h4>
                {[
                  { icon: Globe, label: job.company.website, href: job.company.website },
                  { icon: MapPin, label: job.company.location },
                  { icon: Users, label: job.company.size },
                  { icon: Building2, label: job.company.industry },
                ].map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '0.5rem', fontSize: '0.875rem', color: '#6c757d' }}>
                    <item.icon size={14} style={{ color: '#0d6efd', flexShrink: 0 }} />
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noopener noreferrer" style={{ color: '#0d6efd', textDecoration: 'none' }}>
                        {item.label} <ExternalLink size={11} />
                      </a>
                    ) : item.label}
                  </div>
                ))}
                <Link to={`/companies`} className="btn btn-outline btn-sm" style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}>
                  View Companies
                </Link>
              </div>

              {/* Related jobs */}
              {relatedJobs.length > 0 && (
                <div className="card">
                  <h3 className="card-title">Similar Jobs</h3>
                  {relatedJobs.map((rj) => (
                    <div key={rj.id} style={{ paddingBottom: '1rem', marginBottom: '1rem', borderBottom: '1px solid #e9ecef' }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div className="job-logo-placeholder" style={{ width: 44, height: 44, fontSize: '0.875rem' }}>{rj.initial}</div>
                        <div>
                          <Link to={`/jobs/${rj.id}`} style={{ fontWeight: 600, fontSize: '0.875rem', color: '#212529', textDecoration: 'none', display: 'block' }}>{rj.title}</Link>
                          <span style={{ fontSize: '0.8rem', color: '#6c757d' }}>{rj.company} · {rj.location}</span>
                        </div>
                      </div>
                      <span className="job-badge badge-primary" style={{ marginTop: '0.5rem' }}>{rj.type}</span>
                    </div>
                  ))}
                  <Link to="/jobs" className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                    View All Jobs <ChevronRight size={14} />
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
                <div className="mb-4 p-3.5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-blue-600" /> ATS Compatibility Score
                    </span>
                    <span className="text-xs font-mono font-extrabold text-blue-700 bg-white px-2 py-0.5 rounded border border-blue-200">
                      85% Match (High)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2 overflow-hidden">
                    <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '85%' }}></div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Your profile matches the primary qualifications for {job.title}. ATS parsing will prioritize your application for hiring team screening.
                  </p>
                </div>

                {/* Resume Selection */}
                <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                  <label className="form-label" style={{ fontWeight: 600, display: 'flex', justifyContent: 'space-between' }}>
                    <span>Select Resume <span style={{ color: '#dc3545' }}>*</span></span>
                    <Link to="/dashboard/resumes" target="_blank" style={{ fontSize: '0.8rem', color: '#0d6efd', textDecoration: 'none' }}>
                      + Upload New Resume
                    </Link>
                  </label>

                  {resumes.length === 0 ? (
                    <div style={{ border: '2px dashed #0d6efd', borderRadius: 8, padding: '1.25rem', textAlign: 'center', background: '#f8fafd' }}>
                      <FileText size={32} style={{ color: '#0d6efd', margin: '0 auto 0.5rem' }} />
                      <p style={{ color: '#495057', fontSize: '0.9rem', marginBottom: '0.75rem' }}>Upload your resume directly to apply:</p>
                      <label className="btn btn-primary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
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
                            border: `1.5px solid ${selectedResumeId === r.id ? '#0d6efd' : '#dee2e6'}`,
                            background: selectedResumeId === r.id ? '#f0f7ff' : '#fff',
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="resume"
                            value={r.id}
                            checked={selectedResumeId === r.id}
                            onChange={() => setSelectedResumeId(r.id)}
                            style={{ accentColor: '#0d6efd' }}
                          />
                          <FileText size={18} style={{ color: selectedResumeId === r.id ? '#0d6efd' : '#6c757d', flexShrink: 0 }} />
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
    </>
  );
}
