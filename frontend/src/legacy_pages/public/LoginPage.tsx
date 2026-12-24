'use client';

import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import api from '@/api/client';
import { Briefcase, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, User, CheckCircle2, ArrowLeft } from 'lucide-react';
import { UserRole } from '@/types';

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();

  const initialRole = searchParams.get('role') === 'employer' ? 'employer' : 'seeker';
  const [activeTab, setActiveTab] = useState<'seeker' | 'employer'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address containing "@" and a domain.';
    }

    if (!password) {
      errs.password = 'Password is required.';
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
      await login({ email: email.trim(), password });
      const redirectParam = searchParams.get('redirect');
      const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
        ? redirectParam
        : null;
      let target = safeRedirect || (activeTab === 'employer' ? '/employer' : '/');

      // Redirect job seekers with incomplete profiles to onboarding
      if (activeTab === 'seeker') {
        try {
          const profileRes = await api.get('/users/profile');
          const profile = profileRes.data?.profile;
          const isIncomplete = !profile?.phone || !profile?.headline || !profile?.location;
          if (isIncomplete) {
            if (safeRedirect && typeof window !== 'undefined') {
              localStorage.setItem('post_onboarding_redirect', safeRedirect);
            }
            target = '/onboarding/profile';
          }
        } catch {
          // If profile fetch fails (e.g. non-seeker role), keep default target
        }
      }

      if (typeof window !== 'undefined') {
        window.location.href = target;
      } else {
        navigate(target, { replace: true });
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const redirectParam = searchParams.get('redirect') || new URLSearchParams(window.location.search).get('redirect');
    const safeRedirect = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : null;
    if (safeRedirect) {
      localStorage.setItem('post_login_redirect', safeRedirect);
      document.cookie = `post_login_redirect=${encodeURIComponent(safeRedirect)}; path=/; max-age=300; SameSite=Lax`;
    } else {
      localStorage.removeItem('post_login_redirect');
      document.cookie = 'post_login_redirect=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
    }
    const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
    const query = safeRedirect ? `?redirect=${encodeURIComponent(safeRedirect)}` : '';
    window.location.href = `${apiBase}/auth/google${query}`;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans text-slate-900">
      {/* ── Left Hero Side (Steve Jobs Pop-Art Hero) ── */}
      <div className="hidden lg:flex lg:w-5/12 flex-col justify-between text-white relative overflow-hidden" style={{ background: '#0a0a0a' }}>
        {/* Full-bleed Steve Jobs artwork */}
        <img
          src="/images/jobs_art_hero.jpg"
          alt="Steve Jobs pop-art"
          className="absolute inset-0 w-full h-full object-cover object-top"
          style={{ opacity: 0.80 }}
        />

        {/* Layered gradients over the image */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-transparent pointer-events-none" />

        {/* Subtle dot-grid texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Back to Home Link */}
        <div className="z-10 p-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-white/70 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15"
          >
            <ArrowLeft size={14} /> Back to PagaarUSA
          </Link>
        </div>

        {/* Bottom content block */}
        <div className="z-10 p-8 space-y-5">
          {/* Big JOBS wordmark */}
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-cyan-400 font-mono">PagaarUSA Presents</p>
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
            <p key={`sub-${activeTab}`} className="text-white/60 text-xs font-mono font-semibold tracking-widest uppercase auth-tab-content-enter">
              {activeTab === 'employer' ? '— Recruiter Portal' : '— Your Career, Elevated'}
            </p>
          </div>

          {/* Tagline */}
          <div key={`tag-${activeTab}`} className="auth-tab-content-enter min-h-[40px]">
            <p className="text-white/75 text-sm leading-relaxed max-w-xs font-medium">
              {activeTab === 'employer'
                ? 'Manage requisitions, review ATS-scored applicants, and send verified offers — all in one place.'
                : 'Verified US tech salaries. Direct hiring manager access. Zero recruiter spam.'}
            </p>
          </div>

          {/* Trust badges */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/80">100% Verified Roles · SB 1162 Pay Transparent</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <CheckCircle2 size={11} className="text-emerald-400" />
              </div>
              <span className="text-xs font-bold text-white/80">Direct HR & Engineering Manager Contact</span>
            </div>
          </div>

          {/* Footer */}
          <p className="text-[10px] text-white/30 font-mono pt-2">
            © 2026 PagaarUSA Inc. · US Pay Transparency Compliant
          </p>
        </div>
      </div>

      {/* ── Right Form Side ── */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-xl mx-auto px-6 sm:px-12 py-10 space-y-7 bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5">
          {/* Mobile Back & Logo */}
          <div className="flex items-center justify-between lg:hidden pb-2">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-900 font-black text-xl">
              <div className="w-8 h-8 rounded-lg bg-[#00a7b5] flex items-center justify-center text-white">
                <Briefcase size={16} />
              </div>
              <span>PagaarUSA</span>
            </Link>
            <Link to="/" className="text-xs font-bold text-slate-500 hover:text-slate-800">
              Back to Home
            </Link>
          </div>

          {/* Title Header */}
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Sign in to your account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Don't have an account?{' '}
              <Link
                to={activeTab === 'employer' ? '/register?role=employer' : '/register'}
                className="font-extrabold text-[#008b97] hover:underline"
              >
                {activeTab === 'employer' ? 'Create recruiter account' : 'Create a new account free'}
              </Link>
            </p>
          </div>

          {/* Role Switcher Tabs (Fluid Sliding Indicator) */}
          <div className="relative p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/50 select-none">
            {/* Sliding highlight indicator */}
            <div
              className="absolute top-1.5 bottom-1.5 rounded-xl bg-white shadow-xs transition-all duration-300 ease-out pointer-events-none"
              style={{
                left: activeTab === 'seeker' ? '6px' : 'calc(50% + 2px)',
                width: 'calc(50% - 8px)',
              }}
            />

            <div className="relative z-10 grid grid-cols-2 gap-1 text-xs font-extrabold">
              <button
                type="button"
                onClick={() => setActiveTab('seeker')}
                className={`py-2.5 px-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'seeker'
                    ? 'text-slate-900 font-black'
                    : 'text-slate-600 hover:text-slate-900 font-bold'
                }`}
              >
                <User size={15} className={`transition-colors duration-200 ${activeTab === 'seeker' ? 'text-[#00a7b5]' : 'text-slate-400'}`} />
                <span>Job Seeker</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('employer')}
                className={`py-2.5 px-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'employer'
                    ? 'text-slate-900 font-black'
                    : 'text-slate-600 hover:text-slate-900 font-bold'
                }`}
              >
                <Briefcase size={15} className={`transition-colors duration-200 ${activeTab === 'employer' ? 'text-[#00a7b5]' : 'text-slate-400'}`} />
                <span>Recruiter / Employer</span>
              </button>
            </div>
          </div>

          {/* Google Fast Track Button (Pagaar India 1-Click UI) */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm rounded-xl transition-all flex items-center justify-center gap-3 shadow-2xs cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-200 w-full" />
            <span className="bg-slate-50 px-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 shrink-0">
              OR {activeTab === 'employer' ? 'RECRUITER' : 'SEEKER'} EMAIL LOGIN
            </span>
          </div>

          {/* Alert Message */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2.5">
              <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Main Form */}
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5">
                {activeTab === 'employer' ? 'Work / Recruiter Email' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder={activeTab === 'employer' ? 'recruiter@company.com' : 'you@example.com'}
                  className={`w-full bg-white border ${fieldErrors.email ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : 'border-slate-300 focus:border-[#00a7b5] focus:ring-[#00a7b5]/20'} rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:ring-2 shadow-2xs`}
                />
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-rose-600 font-semibold flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{fieldErrors.email}</span>
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-bold text-[#008b97] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder="Enter your password"
                  className={`w-full bg-white border ${fieldErrors.password ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : 'border-slate-300 focus:border-[#00a7b5] focus:ring-[#00a7b5]/20'} rounded-xl pl-10 pr-10 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:ring-2 shadow-2xs`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-rose-600 font-semibold flex items-center gap-1">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{fieldErrors.password}</span>
                </p>
              )}
            </div>

            {/* Remember Me Checkbox & Employer Quick Link */}
            <div className="flex items-center justify-between pt-1 min-h-[24px]">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-[#00a7b5] accent-[#00a7b5] cursor-pointer"
                />
                <span>Remember me on this device</span>
              </label>

              <div className="min-w-[100px] text-right">
                {activeTab === 'employer' ? (
                  <Link
                    to="/post-job"
                    className="text-xs font-bold text-emerald-700 hover:underline inline-block auth-tab-content-enter"
                  >
                    Post a Job Free &rarr;
                  </Link>
                ) : (
                  <span className="text-xs font-medium text-slate-400">
                    Seeker login
                  </span>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-5 rounded-xl bg-[#00a7b5] hover:bg-[#008b97] text-white font-black text-sm uppercase tracking-wider transition-all shadow-md shadow-[#00a7b5]/20 hover:shadow-lg hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Signing in safely...</span>
                </>
              ) : (
                <span>Sign in safely</span>
              )}
            </button>
          </form>

          {/* Bottom helper banner */}
          <div className="p-3.5 rounded-2xl bg-cyan-50/70 border border-cyan-200/60 text-xs text-slate-700 text-center">
            {activeTab === 'employer' ? (
              <span>
                Want to hire talent?{' '}
                <Link to="/post-job" className="font-bold text-[#008b97] underline">
                  Register as an Employer &amp; Post Free
                </Link>
              </span>
            ) : (
              <span>
                Looking for verified US tech jobs?{' '}
                <Link to="/register" className="font-bold text-[#008b97] underline">
                  Register as Job Seeker &amp; Upload Resume
                </Link>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
