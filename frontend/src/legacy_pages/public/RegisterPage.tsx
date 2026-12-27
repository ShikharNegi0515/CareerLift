'use client';

import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  Mail, Lock, Eye, EyeOff, User, AlertCircle, Loader2,
  Briefcase as BriefcaseIcon, CheckCircle2, Phone,
  UploadCloud, ArrowLeft, Check, Sparkles, Compass, ShieldCheck, Zap
} from 'lucide-react';
import { UserRole } from '@/types';
import api from '@/api/client';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const paramEmail = searchParams.get('email') || '';
  const paramRole = searchParams.get('role') || '';

  useEffect(() => {
    if (paramRole === 'employer') {
      const params = new URLSearchParams(searchParams);
      params.delete('role');
      const qs = params.toString();
      navigate(`/post-job${qs ? `?${qs}` : ''}`, { replace: true });
    }
  }, [paramRole, searchParams, navigate]);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(paramEmail);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Job Seeker role & resume
  const [seekerRole, setSeekerRole] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [resumeName, setResumeName] = useState<string>('');

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const clearFieldError = (fieldName: string) => {
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[fieldName];
        return next;
      });
    }
  };

  const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setResumeName(file.name);
      clearFieldError('resume');
    }
  };

  const handleGoogleRegister = () => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    window.location.href = `${apiBase}/auth/google?role=job_seeker`;
  };

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!firstName.trim()) errs.firstName = 'First name is required.';
    if (!lastName.trim()) errs.lastName = 'Last name is required.';

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address.';
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      errs.phone = 'Mobile / phone number is required.';
    } else if (!/^[0-9+\s()\-]{10,20}$/.test(cleanPhone) || (cleanPhone.match(/\d/g) || []).length < 10) {
      errs.phone = 'Please enter a valid 10-digit mobile number.';
    }

    if (!seekerRole.trim()) {
      errs.seekerRole = 'Please enter your current role or target job title.';
    }

    if (!resumeFile) {
      errs.resume = 'Please upload your resume (PDF or DOCX) to continue.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 8) {
      errs.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      errs.confirmPassword = 'Confirmation password is required.';
    } else if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        email: email.trim(),
        password,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        role: UserRole.JOB_SEEKER,
      });

      // Persist the phone & target role collected during registration
      await api.put('/users/profile', {
        phone: phone.trim(),
        headline: seekerRole.trim(),
      });

      // Upload the mandatory resume
      if (resumeFile) {
        const formData = new FormData();
        formData.append('file', resumeFile);
        formData.append('syncSkills', 'true');
        await api.post('/resumes/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      if (typeof window !== 'undefined') {
        window.location.href = '/dashboard';
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans text-slate-900">
      {/* ── Left Hero Side (Pop-Art Tech Seeker Aesthetic) ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between text-white relative overflow-hidden" style={{ background: '#0a0a0a' }}>
        <img
          src="/images/jobs_art_hero.jpg"
          alt="Steve Jobs Pop Art"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ opacity: 0.82 }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent pointer-events-none" />

        {/* Back Link */}
        <div className="z-10 p-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15"
          >
            <ArrowLeft size={14} /> Back to PagaarUSA
          </Link>
        </div>

        {/* Bottom Hero Description */}
        <div className="z-10 p-8 space-y-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-wider border border-cyan-400/30">
              <Compass size={12} /> Tech Talent Community
            </div>
            <h1
              className="font-black leading-none tracking-tighter"
              style={{
                fontSize: 'clamp(3.5rem, 7vw, 5.2rem)',
                background: 'linear-gradient(135deg, #ffffff 30%, #00d4e8 70%, #00a7b5 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              CANDIDATES
            </h1>
            <p className="text-white/70 text-xs font-mono font-semibold tracking-widest uppercase">
              — Your Career, Elevated
            </p>
          </div>

          <p className="text-white/80 text-sm leading-relaxed max-w-sm font-medium">
            Join 50,000+ developers, AI researchers, and tech engineers finding high-paying roles with verified salaries and direct hiring access.
          </p>

          <div className="flex flex-col gap-2 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/90">100% Free Forever for Job Seekers</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/90">Direct Contact with Engineering Managers</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/90">Free AI ATS Resume Auditor & Optimizer</span>
            </div>
          </div>

          <p className="text-[10px] text-white/30 font-mono pt-1">
            © 2026 PagaarUSA Inc. · Zero Recruiter Fluff
          </p>
        </div>
      </div>

      {/* ── Right Form Side (Candidate Register) ── */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-2xl mx-auto px-6 sm:px-12 py-10 space-y-6 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5">
          {/* Header */}
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-[11px] font-bold">
              <User size={13} />
              <span>Job Seeker Sign Up</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Create your candidate profile
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-extrabold text-[#008b97] hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {/* Quick Switch Callout for Employers */}
          <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-2xl flex items-center justify-between text-xs">
            <span className="text-amber-900 font-semibold">Are you hiring talent instead?</span>
            <Link to="/post-job" className="font-extrabold text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1">
              <span>Go to Employer Portal →</span>
            </Link>
          </div>

          {/* Google Fast Track */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <span>Fast Track Registration</span>
              <span className="text-[#008b97] font-extrabold flex items-center gap-1">
                <Sparkles size={11} /> 1-Click Setup
              </span>
            </div>
            <button
              type="button"
              onClick={handleGoogleRegister}
              className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-3 shadow-2xs cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>Sign up as Job Seeker with Google</span>
            </button>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-slate-50 px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 shrink-0">
              OR REGISTER WITH EMAIL
            </span>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Personal Details */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">1</span>
                <span>Personal Information</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    First Name *
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        clearFieldError('firstName');
                      }}
                      placeholder="e.g. Alex"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.firstName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.firstName && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.firstName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Last Name *
                  </label>
                  <div className="relative">
                    <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        clearFieldError('lastName');
                      }}
                      placeholder="e.g. Vance"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.lastName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.lastName && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.lastName}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clearFieldError('email');
                      }}
                      placeholder="you@example.com"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.email}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9+\s()\-]/g, '');
                        setPhone(val);
                        clearFieldError('phone');
                      }}
                      placeholder="+1 (555) 000-0000"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.phone ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.phone}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Target Role & Resume */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                <div className="flex items-center gap-2 font-black text-slate-900 uppercase tracking-wider">
                  <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Target Role & Resume</span>
                </div>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1">
                  <Zap size={10} /> Fast-track callbacks
                </span>
              </div>

              <div className="text-xs">
                <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                  Desired Role / Technical Specialty *
                </label>
                <div className="relative">
                  <BriefcaseIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={seekerRole}
                    onChange={(e) => {
                      setSeekerRole(e.target.value);
                      clearFieldError('seekerRole');
                    }}
                    placeholder="e.g. Senior Full Stack Engineer, AI Researcher, DevOps"
                    className={`w-full bg-slate-50/70 border ${fieldErrors.seekerRole ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                  />
                </div>
                {fieldErrors.seekerRole && (
                  <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>{fieldErrors.seekerRole}</span>
                  </p>
                )}
              </div>

              <div>
                <div className={`relative border-2 border-dashed ${fieldErrors.resume ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 hover:border-[#00a7b5] bg-slate-50/50'} rounded-xl p-4 text-center transition-colors cursor-pointer group`}>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <UploadCloud size={24} className={`${fieldErrors.resume ? 'text-rose-400' : 'text-slate-400 group-hover:text-[#00a7b5]'} transition-colors`} />
                    <span className="text-xs font-bold text-slate-800">
                      {resumeName ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <Check size={14} /> {resumeName}
                        </span>
                      ) : (
                        <>Click to attach resume <span className="text-rose-500">*</span> (Required)</>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400">PDF or DOCX (Auto-parsed by PagaarUSA ATS)</span>
                  </div>
                </div>
                {fieldErrors.resume && (
                  <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                    <AlertCircle size={12} className="shrink-0" />
                    <span>{fieldErrors.resume}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Password Security */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">3</span>
                <span>Security & Password</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Password (Min. 8 chars) *
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        clearFieldError('password');
                      }}
                      placeholder="Min. 8 characters"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.password ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-8 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.password}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        clearFieldError('confirmPassword');
                      }}
                      placeholder="Re-enter password"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.confirmPassword ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.confirmPassword && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.confirmPassword}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-6 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/20 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Creating Candidate Account...</span>
                </>
              ) : (
                <span>Create Free Job Seeker Account</span>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              By creating an account, you agree to PagaarUSA's{' '}
              <Link to="/about" className="text-slate-600 underline">Terms of Service</Link> and{' '}
              <Link to="/about" className="text-slate-600 underline">Privacy Policy</Link>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
