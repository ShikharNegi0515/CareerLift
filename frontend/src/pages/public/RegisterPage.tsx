import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  Briefcase, Mail, Lock, Eye, EyeOff, User, AlertCircle, Loader2,
  Briefcase as BriefcaseIcon, Search, Building2, Globe,
  ShieldCheck, MapPin, Users, Sparkles, CheckCircle2, Phone,
  UploadCloud, FileText, ArrowLeft, Check, Award
} from 'lucide-react';
import { UserRole } from '@/types';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { register } = useAuth();

  const paramRole = searchParams.get('role');
  const paramEmail = searchParams.get('email') || '';
  const paramCompany = searchParams.get('company') || '';
  const inviteToken = searchParams.get('inviteToken') || '';

  const [role, setRole] = useState<UserRole.JOB_SEEKER | UserRole.EMPLOYER>(
    paramRole === 'employer' ? UserRole.EMPLOYER : UserRole.JOB_SEEKER
  );
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState(paramEmail);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Job Seeker optional resume
  const [resumeName, setResumeName] = useState<string>('');

  // Employer verification fields
  const [companyName, setCompanyName] = useState(paramCompany);
  const [jobTitle, setJobTitle] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [industry, setIndustry] = useState('Technology & Software');
  const [companySize, setCompanySize] = useState('11-50 employees');
  const [location, setLocation] = useState('');
  const [hiringExperience, setHiringExperience] = useState('3-5 years');
  const [hiringLevel, setHiringLevel] = useState('Mid to Senior (L4-L6)');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (paramRole === 'employer') {
      setRole(UserRole.EMPLOYER);
    } else {
      setRole(UserRole.JOB_SEEKER);
    }
    if (paramEmail && !email) {
      setEmail(paramEmail);
    }
    if (paramCompany && !companyName) {
      setCompanyName(paramCompany);
    }
  }, [paramRole, paramEmail, paramCompany]);

  const handleRoleToggle = (newRole: UserRole.JOB_SEEKER | UserRole.EMPLOYER) => {
    setRole(newRole);
    setError('');
    setSearchParams(newRole === UserRole.EMPLOYER ? { role: 'employer' } : {});
  };

  const isFreeEmail =
    role === UserRole.EMPLOYER &&
    /@(gmail|yahoo|hotmail|outlook|aol|icloud)\.com$/i.test(email.trim());

  const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeName(file.name);
    }
  };

  const handleGoogleMock = () => {
    setError('Google Fast-Track Registration requires active enterprise OAuth credentials. Please complete the verified direct registration below.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (role === UserRole.EMPLOYER) {
      if (!companyName.trim()) {
        setError('Company name is required for employer registration.');
        return;
      }
      if (!jobTitle.trim()) {
        setError('Please specify your work designation / job title.');
        return;
      }
      if (!companyWebsite.trim()) {
        setError('Official company website URL is required.');
        return;
      }
      if (!location.trim()) {
        setError('Company headquarters or primary location is required.');
        return;
      }
    }

    setError('');
    setLoading(true);
    try {
      await register({
        email,
        password,
        firstName,
        lastName,
        role,
        ...(role === UserRole.EMPLOYER && {
          companyName: companyName.trim(),
          jobTitle: jobTitle.trim(),
          companyWebsite: companyWebsite.trim(),
          industry,
          companySize,
          location: location.trim(),
          inviteToken: inviteToken || undefined,
        }),
      });
      navigate(role === UserRole.EMPLOYER ? '/employer' : '/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans text-slate-900">
      {/* ── Left Hero Side (Matching Pagaar India Split Screen) ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-[#003847] via-[#005763] to-[#00a7b5] p-12 flex-col justify-between text-white relative overflow-hidden">
        {/* Ambient decorative blurs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#00a7b5]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Back Link */}
        <div className="z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-cyan-200 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15"
          >
            <ArrowLeft size={14} /> Back to CareerLift
          </Link>
        </div>

        {/* Center Content */}
        <div className="z-10 space-y-6 my-auto max-w-md">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg">
            {role === UserRole.EMPLOYER ? (
              <Building2 size={28} className="text-cyan-300" />
            ) : (
              <Briefcase size={28} className="text-cyan-300" />
            )}
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/20 border border-cyan-300/30 text-cyan-200 text-xs font-mono font-bold">
              <Sparkles size={13} /> {role === UserRole.EMPLOYER ? 'VERIFIED EMPLOYER REGISTRATION' : 'JOIN CAREERLIFT FOR FREE'}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              {role === UserRole.EMPLOYER
                ? 'Hire Pre-Vetted US Tech Talent Free'
                : 'Accelerate Your US Tech Career'}
            </h1>

            <p className="text-cyan-100 text-sm leading-relaxed font-normal">
              {role === UserRole.EMPLOYER
                ? 'Create your verified company hiring profile. Post unlimited verified positions with California SB 1162 / NYC pay transparency compliance, and access qualified engineers.'
                : 'Sign up to discover verified engineering compensation benchmarks, apply directly to hiring managers with zero agency middleman fees, and track your applications in real-time.'}
            </p>
          </div>

          {/* Social Proof Checklist */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2.5 text-xs font-semibold text-white">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>100% Free Job Postings &amp; Applications</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Direct Engineering Manager &amp; Recruiter Messaging</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Built-in ATS Resume Scanner &amp; Google XYZ Bullet Optimizer</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="z-10 text-xs text-cyan-200/80 font-mono">
          Trusted by 500+ Verified US Tech Teams &bull; California SB 1162 Compliant
        </div>
      </div>

      {/* ── Right Form Side (Dynamic Seeker vs Recruiter Dossier) ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12 overflow-y-auto">
        <div className={`w-full ${role === UserRole.EMPLOYER ? 'max-w-2xl' : 'max-w-lg'} space-y-6 transition-all duration-300`}>
          {/* Mobile Back & Brand */}
          <div className="flex items-center justify-between lg:hidden pb-2">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-900 font-black text-xl">
              <div className="w-8 h-8 rounded-lg bg-[#00a7b5] flex items-center justify-center text-white">
                <Briefcase size={16} />
              </div>
              <span>CareerLift</span>
            </Link>
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-slate-800">
              Back to Home
            </Link>
          </div>

          {/* Title Header */}
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {role === UserRole.EMPLOYER ? 'Create your Recruiter Profile' : 'Create your account'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="font-extrabold text-[#008b97] hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {/* Role Switcher Pill Bar (Pagaar India Style) */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-200/80 rounded-2xl gap-1 text-xs font-extrabold border border-slate-300/50">
            <button
              type="button"
              onClick={() => handleRoleToggle(UserRole.JOB_SEEKER)}
              className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === UserRole.JOB_SEEKER
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900 font-bold'
              }`}
            >
              <User size={15} className={role === UserRole.JOB_SEEKER ? 'text-[#00a7b5]' : 'text-slate-400'} />
              <span>Job Seeker</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleToggle(UserRole.EMPLOYER)}
              className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                role === UserRole.EMPLOYER
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900 font-bold'
              }`}
            >
              <Briefcase size={15} className={role === UserRole.EMPLOYER ? 'text-[#00a7b5]' : 'text-slate-400'} />
              <span>Recruiter / Employer</span>
            </button>
          </div>

          {/* Google Fast Track Button (Pagaar India UI) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              <span>Fast Track Registration</span>
              <span className="text-[#008b97] font-extrabold flex items-center gap-1">
                <Sparkles size={11} /> 1-Click Setup
              </span>
            </div>
            <button
              type="button"
              onClick={handleGoogleMock}
              className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-3 shadow-2xs cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{role === UserRole.EMPLOYER ? 'Sign up as Recruiter with Google' : 'Sign up with Google'}</span>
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
          <form onSubmit={handleSubmit} className="space-y-5">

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
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Alex"
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                  </div>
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
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Vance"
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    {role === UserRole.EMPLOYER ? 'Work / Business Email *' : 'Email Address *'}
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={role === UserRole.EMPLOYER ? 'recruiter@company.com' : 'you@example.com'}
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                  </div>
                  {isFreeEmail && (
                    <p className="mt-1 text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                      <AlertCircle size={12} />
                      Tip: Official business domains (@yourcompany.com) are approved instantly.
                    </p>
                  )}
                </div>

                <div>
                  <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                    Mobile Number (Optional)
                  </label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2 (Seeker Only): Upload Resume (Pagaar India Feature) */}
            {role === UserRole.JOB_SEEKER && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-xs">
                  <div className="flex items-center gap-2 font-black text-slate-900 uppercase tracking-wider">
                    <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">2</span>
                    <span>Upload Resume</span>
                  </div>
                  <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full text-[10px] flex items-center gap-1">
                    ⚡ 80% higher chance of HR callbacks
                  </span>
                </div>

                <div className="relative border-2 border-dashed border-slate-200 hover:border-[#00a7b5] rounded-xl p-4 text-center bg-slate-50/50 transition-colors cursor-pointer group">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeSelect}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center space-y-1">
                    <UploadCloud size={24} className="text-slate-400 group-hover:text-[#00a7b5] transition-colors" />
                    <span className="text-xs font-bold text-slate-800">
                      {resumeName ? (
                        <span className="text-emerald-700 flex items-center gap-1">
                          <Check size={14} /> {resumeName}
                        </span>
                      ) : (
                        'Click to browse or drag & drop your resume'
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400">Accepted: PDF, Word (Max 5MB)</span>
                  </div>
                </div>
              </div>
            )}

            {/* Section 2 (Employer Only): Professional Details & Company (Pagaar India Recruiter Dossier) */}
            {role === UserRole.EMPLOYER && (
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
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Stripe, Acme Corp"
                        className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                      />
                    </div>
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
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="e.g. Lead Tech Recruiter, VP Engineering"
                        className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                      />
                    </div>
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
                        onChange={(e) => setCompanyWebsite(e.target.value)}
                        placeholder="https://company.com"
                        className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                      />
                    </div>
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
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. San Francisco, CA / New York, NY"
                        className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                      />
                    </div>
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
            )}

            {/* Section 3 (Employer Only): Hiring Preferences (Pagaar India Feature) */}
            {role === UserRole.EMPLOYER && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                  <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">3</span>
                  <span>Hiring Preferences</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                      Experience in Hiring
                    </label>
                    <select
                      value={hiringExperience}
                      onChange={(e) => setHiringExperience(e.target.value)}
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    >
                      <option value="Less than 1 year">Less than 1 year</option>
                      <option value="1-3 years">1-3 years</option>
                      <option value="3-5 years">3-5 years</option>
                      <option value="5+ years">5+ years (Senior Recruiter)</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-extrabold uppercase tracking-wider text-slate-600 block mb-1">
                      Primary Seniority Level Hired
                    </label>
                    <select
                      value={hiringLevel}
                      onChange={(e) => setHiringLevel(e.target.value)}
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    >
                      <option value="Entry / Graduate (L3)">Entry / Graduate (L3)</option>
                      <option value="Mid to Senior (L4-L6)">Mid to Senior (L4-L6)</option>
                      <option value="Staff / Principal / Director (L7+)">Staff / Principal / Director (L7+)</option>
                      <option value="All Levels">All Levels</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Section: Password Security */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 text-xs font-black text-slate-900 uppercase tracking-wider">
                <span className="w-5 h-5 rounded-full bg-[#00a7b5] text-white flex items-center justify-center text-[10px]">
                  {role === UserRole.EMPLOYER ? '4' : '3'}
                </span>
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
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-8 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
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
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full bg-slate-50/70 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:bg-white focus:border-[#00a7b5]"
                    />
                  </div>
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
                  <span>{role === UserRole.EMPLOYER ? 'Verifying Recruiter Dossier...' : 'Creating CareerLift Account...'}</span>
                </>
              ) : role === UserRole.EMPLOYER ? (
                <span>Complete Recruiter Setup &amp; Post Free</span>
              ) : (
                <span>Create Free Job Seeker Account</span>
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
