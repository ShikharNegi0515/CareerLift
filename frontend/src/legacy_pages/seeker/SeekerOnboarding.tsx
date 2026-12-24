'use client';

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import api from '@/api/client';
import {
  User,
  Phone,
  Briefcase,
  MapPin,
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ArrowRight,
  Wrench,
} from 'lucide-react';

const SUGGESTED_SKILLS = [
  'Sales & Marketing',
  'Customer Support',
  'Data Entry',
  'React',
  'TypeScript',
  'Node.js',
  'Python / AI',
  'Full Stack Development',
  'Digital Marketing & SEO',
  'Human Resources (HR)',
  'Accounting / Finance',
  'Graphic Design',
  'Project Management',
  'SQL & Analytics',
];

export default function SeekerOnboarding() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [location, setLocation] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [existingResumeName, setExistingResumeName] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        const u = res.data?.user;
        const p = res.data?.profile;

        const nameParts = [u?.firstName || user?.firstName, u?.lastName || user?.lastName]
          .filter(Boolean)
          .join(' ')
          .trim();
        if (nameParts) setFullName(nameParts);
        if (p?.phone) setPhone(p.phone);
        if (p?.headline) setHeadline(p.headline);
        if (p?.location) setLocation(p.location);
        if (Array.isArray(p?.skills) && p.skills.length > 0) {
          setSkillsText(p.skills.join(', '));
        }

        // Check if user already uploaded a resume
        try {
          const rRes = await api.get('/resumes');
          const list = Array.isArray(rRes.data) ? rRes.data : rRes.data?.data || [];
          if (list.length > 0) {
            setExistingResumeName(list[0].fileName || list[0].originalName || 'Uploaded Resume');
          }
        } catch {
          // Ignore resume fetch error
        }
      } catch {
        const fallbackName = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim();
        if (fallbackName) setFullName(fallbackName);
      } finally {
        setLoadingProfile(false);
      }
    };

    void loadProfile();
  }, [user?.firstName, user?.lastName]);

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];
    const ext = file.name.toLowerCase();
    if (!allowed.includes(file.type) && !ext.endsWith('.pdf') && !ext.endsWith('.doc') && !ext.endsWith('.docx') && !ext.endsWith('.txt')) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: 'Please upload a PDF, DOC, DOCX, or TXT file.',
      }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        resume: 'File size must be under 10MB.',
      }));
      return;
    }
    setResumeFile(file);
    clearFieldError('resume');
  };

  const toggleSkill = (skill: string) => {
    const current = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((s) => s.toLowerCase() === skill.toLowerCase());
    if (exists) {
      setSkillsText(current.filter((s) => s.toLowerCase() !== skill.toLowerCase()).join(', '));
    } else {
      setSkillsText([...current, skill].join(', '));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!fullName.trim()) errs.fullName = 'Full name is required.';
    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      errs.phone = 'Mobile number is required.';
    } else if (!/^[0-9+\s()\-]{10,20}$/.test(cleanPhone) || (cleanPhone.match(/\d/g) || []).length < 10) {
      errs.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!headline.trim()) errs.headline = 'Job title or target role is required.';
    if (!location.trim()) errs.location = 'Current city / location is required.';
    if (!resumeFile && !existingResumeName) {
      errs.resume = 'Please upload your resume to complete your profile.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const parts = fullName.trim().split(/\s+/);
      const firstName = parts[0] || '';
      const lastName = parts.slice(1).join(' ');
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await api.put('/users/profile', {
        firstName,
        lastName,
        phone: phone.trim(),
        headline: headline.trim(),
        location: location.trim(),
        skills,
      });

      if (resumeFile) {
        const formData = new FormData();
        formData.append('file', resumeFile);
        formData.append('syncSkills', 'true');
        await api.post('/resumes/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      await refreshUser();

      const savedRedirect =
        typeof window !== 'undefined' ? localStorage.getItem('post_onboarding_redirect') : null;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('post_onboarding_redirect');
      }
      const target =
        savedRedirect && savedRedirect.startsWith('/') && !savedRedirect.startsWith('//')
          ? savedRedirect
          : '/dashboard';

      navigate(target, { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to save your profile. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-[#00a7b5] animate-spin mb-3" />
        <p className="text-sm font-medium text-slate-500">Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Complete Your Profile
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-2">
            A complete profile increases your chances of getting hired by up to 80%
          </p>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 sm:p-8 space-y-7"
          noValidate
        >
          {/* Card Header */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 text-[#008b97] text-[11px] font-bold uppercase tracking-wider border border-teal-100">
              <Sparkles size={12} /> Quick 1-Step Setup
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Complete Your Candidate Profile
            </h2>
            <p className="text-sm text-slate-500">
              Fill in your core details once to apply for thousands of verified jobs in 1 click.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Section 1: Basic & Contact Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              <User size={15} className="text-[#00a7b5]" />
              <span>Basic & Contact Details</span>
              <span className="text-red-500">*</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearFieldError('fullName');
                    }}
                    placeholder="e.g. Alex Johnson"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/25 focus:border-[#00a7b5] transition-all ${
                      fieldErrors.fullName ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.fullName && (
                  <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.fullName}</p>
                )}
              </div>

              {/* Mobile Number */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearFieldError('phone');
                    }}
                    placeholder="e.g. +1 (555) 123-4567"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/25 focus:border-[#00a7b5] transition-all ${
                      fieldErrors.phone ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.phone}</p>
                )}
              </div>

              {/* Job Title / Target Role */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Job Title / Target Role <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={headline}
                    onChange={(e) => {
                      setHeadline(e.target.value);
                      clearFieldError('headline');
                    }}
                    placeholder="e.g. Software Engineer, Sales Executive"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/25 focus:border-[#00a7b5] transition-all ${
                      fieldErrors.headline ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.headline && (
                  <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.headline}</p>
                )}
              </div>

              {/* Current City / Location */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Current City / Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      clearFieldError('location');
                    }}
                    placeholder="e.g. New York, Austin, Remote"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/25 focus:border-[#00a7b5] transition-all ${
                      fieldErrors.location ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {fieldErrors.location && (
                  <p className="text-[11px] text-red-600 mt-1 font-medium">{fieldErrors.location}</p>
                )}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Resume Document */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                <FileText size={15} className="text-[#00a7b5]" />
                <span>Resume Document</span>
                <span className="text-red-500">*</span>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                Direct HR Shortlist
              </span>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0] || null;
                handleFileChange(file);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-[#00a7b5] bg-teal-50/60'
                  : fieldErrors.resume
                  ? 'border-red-300 bg-red-50/30 hover:border-red-400'
                  : resumeFile || existingResumeName
                  ? 'border-emerald-300 bg-emerald-50/40'
                  : 'border-slate-200 bg-slate-50/50 hover:border-[#00a7b5]/60 hover:bg-teal-50/20'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
              />

              {resumeFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{resumeFile.name}</p>
                    <p className="text-xs text-slate-500">
                      {(resumeFile.size / 1024 / 1024).toFixed(2)} MB · Click to replace
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setResumeFile(null);
                    }}
                    className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-500"
                    aria-label="Remove file"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : existingResumeName ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={20} />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-800">{existingResumeName}</p>
                    <p className="text-xs text-slate-500">Already uploaded · Click to upload a new resume</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="w-11 h-11 rounded-full bg-teal-50 text-[#00a7b5] flex items-center justify-center mx-auto">
                    <UploadCloud size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Click to upload or drag & drop your resume
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Supports PDF, Word (DOC/DOCX), and TXT (up to 10MB)
                    </p>
                  </div>
                </div>
              )}
            </div>
            {fieldErrors.resume && (
              <p className="text-[11px] text-red-600 font-medium">{fieldErrors.resume}</p>
            )}
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Skills, Experience & Education */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              <Wrench size={15} className="text-[#00a7b5]" />
              <span>Skills & Expertise</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Key Skills (Comma Separated)
              </label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="e.g. Sales, React, Python, SQL, Project Management"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00a7b5]/25 focus:border-[#00a7b5] transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {SUGGESTED_SKILLS.map((skill) => {
                const selected = skillsText
                  .split(',')
                  .map((s) => s.trim().toLowerCase())
                  .includes(skill.toLowerCase());
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#00a7b5] text-white border-[#00a7b5] shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#00a7b5]/50 hover:bg-teal-50/40'
                    }`}
                  >
                    {selected ? '✓ ' : '+ '}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] disabled:opacity-60 text-white font-extrabold text-sm shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Saving Profile...</span>
                </>
              ) : (
                <>
                  <span>Complete Profile & Continue</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

