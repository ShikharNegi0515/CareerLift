'use client';

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  Briefcase, Mail, Lock, Eye, EyeOff, User, AlertCircle, Loader2,
  Building2, Globe, MapPin, CheckCircle2, Phone, ArrowLeft, Sparkles,
  Briefcase as BriefcaseIcon
} from 'lucide-react';
import { UserRole } from '@/types';

export default function EmployerRegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();

  const paramEmail = searchParams.get('email') || '';
  const paramCompany = searchParams.get('company') || '';
  const inviteToken = searchParams.get('inviteToken') || '';

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(paramEmail);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Employer verification fields
  const [companyName, setCompanyName] = useState(paramCompany);
  const [jobTitle, setJobTitle] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [industry, setIndustry] = useState('Technology & Software');
  const [companySize, setCompanySize] = useState('11-50 employees');
  const [location, setLocation] = useState('');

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

  const handleGoogleRegister = () => {
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    window.location.href = `${apiBase}/auth/google?role=employer`;
  };

  const isFreeEmail = /@(gmail|yahoo|hotmail|outlook|aol|icloud)\.com$/i.test(email.trim());

  const validate = () => {
    const errs: Record<string, string> = {};

    if (!firstName.trim()) errs.firstName = 'First name is required.';
    if (!lastName.trim()) errs.lastName = 'Last name is required.';

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errs.email = 'Work email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid work email address.';
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone) {
      errs.phone = 'Mobile or direct phone number is required.';
    } else if (!/^[0-9+\s()\-]{7,20}$/.test(cleanPhone) || (cleanPhone.match(/\d/g) || []).length < 7) {
      errs.phone = 'Phone number must contain only numbers and valid symbols (+, -, ()). Minimum 7 digits.';
    }

    if (!companyName.trim()) {
      errs.companyName = 'Company / organization name is required.';
    }
    if (!jobTitle.trim()) {
      errs.jobTitle = 'Your designation (e.g. Lead Tech Recruiter, VP Engineering) is required.';
    }
    if (!companyWebsite.trim()) {
      errs.companyWebsite = 'Official company website URL is required.';
    } else if (!/^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/i.test(companyWebsite.trim())) {
      errs.companyWebsite = 'Please enter a valid URL (e.g. https://company.com).';
    }
    if (!location.trim()) {
      errs.location = 'Headquarters location is required.';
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
        role: UserRole.EMPLOYER,
        companyName: companyName.trim(),
        jobTitle: jobTitle.trim(),
        companyWebsite: companyWebsite.trim(),
        industry,
        companySize,
        location: location.trim(),
        inviteToken: inviteToken || undefined,
      });
      navigate('/employer/jobs/new');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Employer registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans text-slate-900">
      {/* ── Left Hero Side (Steve Jobs Pop-Art Hero — Same as Original) ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between text-white relative overflow-hidden" style={{ background: '#0a0a0a' }}>
        <img
          src="/images/jobs_art_hero.jpg"
          alt="Steve Jobs pop-art"
          className="absolute inset-0 w-full h-full object-cover object-center"
          style={{ opacity: 0.80 }}
        />

        {/* Layered gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Dot-grid texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Back Link */}
        <div className="z-10 p-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15"
          >
            <ArrowLeft size={14} /> Back to CareerLift
          </Link>
        </div>

        {/* Bottom Hero Description */}
        <div className="z-10 p-8 space-y-5">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-cyan-400 font-mono">CareerLift Presents</p>
            <h1
              className="font-black leading-none tracking-tighter"
              style={{
                fontSize: 'clamp(3.5rem, 7vw, 5.5rem)',
                background: 'linear-gradient(135deg, #ffffff 30%, #00d4e8 70%, #00a7b5 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              JOBS
            </h1>
            <p className="text-white/60 text-xs font-mono font-semibold tracking-widest uppercase">
              — Recruiter Portal
            </p>
          </div>

          <div>
            <p className="text-white/75 text-sm leading-relaxed max-w-xs font-medium">
              Post verified roles, access pre-vetted engineers, and manage hiring — all fully SB 1162 compliant.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/80">100% Free Job Postings & Applications</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/80">Direct HR & Engineering Manager Contact</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/80">Built-in ATS Scanner & Automated Distribution</span>
            </div>
          </div>

          <p className="text-[10px] text-white/30 font-mono pt-2">
            © 2026 CareerLift Inc. · Trusted by 500+ US Tech Teams
          </p>
        </div>
      </div>

      {/* ── Right Form Side (Light Theme Original Dossier Form) ── */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-3xl mx-auto px-6 sm:px-12 py-10 space-y-6 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5">
          {/* Header */}
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Create your Recruiter Profile
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-extrabold text-[#008b97] hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {/* Role Badge Indicator (Clean, non-switchable badge) */}
          <div className="flex items-center justify-between p-3 bg-slate-100 rounded-2xl border border-slate-200 select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center bg-amber-100 text-amber-700">
                <Briefcase size={16} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-900">
                  Recruiter & Employer Registration
                </p>
                <p className="text-[11px] text-slate-500">
                  Post verified roles and hire talent
                </p>
              </div>
            </div>
            <Link
              to="/register"
              className="text-xs font-bold text-[#008b97] hover:underline"
            >
              Looking for jobs?
            </Link>
          </div>

          {/* Google Fast Track Button */}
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
              <span>Sign up as Recruiter with Google</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-slate-50 px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 shrink-0">
              OR REGISTER WITH MANUAL FORM
            </span>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* ── Form Section ── */}
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Section 1: Personal Contact Details */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">1</span>
                <span>Personal Details</span>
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
                    Work / Business Email *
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
                      placeholder="recruiter@company.com"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.email ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.email ? (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.email}</span>
                    </p>
                  ) : isFreeEmail ? (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} />
                      Tip: Official business domains (@yourcompany.com) are approved instantly.
                    </p>
                  ) : null}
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

            {/* Section 2: Professional Details & Company */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">2</span>
                <span>Professional Details &amp; Company</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Current Company Name *
                  </label>
                  <div className="relative">
                    <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        clearFieldError('companyName');
                      }}
                      placeholder="e.g. Stripe, Acme Corp"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.companyName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.companyName && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.companyName}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Current Designation / Job Title *
                  </label>
                  <div className="relative">
                    <BriefcaseIcon size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={jobTitle}
                      onChange={(e) => {
                        setJobTitle(e.target.value);
                        clearFieldError('jobTitle');
                      }}
                      placeholder="e.g. Lead Tech Recruiter, VP Engineering"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.jobTitle ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.jobTitle && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.jobTitle}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Official Company Website *
                  </label>
                  <div className="relative">
                    <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      required
                      value={companyWebsite}
                      onChange={(e) => {
                        setCompanyWebsite(e.target.value);
                        clearFieldError('companyWebsite');
                      }}
                      placeholder="https://company.com"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.companyWebsite ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.companyWebsite && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.companyWebsite}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Headquarters Location *
                  </label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        clearFieldError('location');
                      }}
                      placeholder="e.g. San Francisco, CA / New York, NY"
                      className={`w-full bg-slate-50/70 border ${fieldErrors.location ? 'border-rose-400 focus:border-rose-500' : 'border-slate-300 focus:border-[#00a7b5]'} rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white`}
                    />
                  </div>
                  {fieldErrors.location && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} className="shrink-0" />
                      <span>{fieldErrors.location}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Industry Sector
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                  >
                    <option value="Technology & Software">Technology &amp; Software</option>
                    <option value="AI & Machine Learning">AI &amp; Machine Learning</option>
                    <option value="Financial Services & Fintech">Financial Services &amp; Fintech</option>
                    <option value="Healthcare & Life Sciences">Healthcare &amp; Life Sciences</option>
                    <option value="E-Commerce & Retail">E-Commerce &amp; Retail</option>
                    <option value="Cloud Infrastructure & DevOps">Cloud Infrastructure &amp; DevOps</option>
                  </select>
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Company Headcount
                  </label>
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                  >
                    <option value="1-10 employees">1-10 employees (Seed / Early)</option>
                    <option value="11-50 employees">11-50 employees (Series A/B)</option>
                    <option value="51-200 employees">51-200 employees (Mid-Market)</option>
                    <option value="201-500 employees">201-500 employees (Growth Tech)</option>
                    <option value="500+ employees">500+ employees (Public Enterprise)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Password Security */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">3</span>
                <span>Security &amp; Password</span>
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
                  <span>Verifying Recruiter Dossier...</span>
                </>
              ) : (
                <span>Complete Recruiter Setup &amp; Post Free</span>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-400">
              By registering, you agree to CareerLift's{' '}
              <Link to="/about" className="text-slate-600 underline">Terms of Service</Link> and{' '}
              <Link to="/about" className="text-slate-600 underline">Privacy Policy</Link>.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
