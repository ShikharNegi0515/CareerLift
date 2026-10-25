import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { Briefcase, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, User, Search, CheckCircle2, Sparkles, ArrowLeft } from 'lucide-react';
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
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login({ email, password });
      navigate(activeTab === 'employer' ? '/employer' : '/');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleMock = () => {
    setError('Google Single Sign-On is configured for verified production OAuth clients. Please sign in with your email & password.');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 font-sans text-slate-900">
      {/* ── Left Hero Side (Pagaar India Gradient Tech Hero) ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-[#003847] via-[#005763] to-[#00a7b5] p-12 flex-col justify-between text-white relative overflow-hidden">
        {/* Background glow orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-[#00a7b5]/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Back to Home Link */}
        <div className="z-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-cyan-200 hover:text-white transition-colors bg-white/10 px-3.5 py-1.5 rounded-full backdrop-blur-md border border-white/15"
          >
            <ArrowLeft size={14} /> Back to CareerLift
          </Link>
        </div>

        {/* Hero Card & Content */}
        <div className="z-10 space-y-6 my-auto max-w-md">
          <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-lg">
            <Briefcase size={28} className="text-cyan-300" />
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-400/20 border border-cyan-300/30 text-cyan-200 text-xs font-mono font-bold">
              <Sparkles size={13} /> {activeTab === 'employer' ? 'RECRUITER ACCESS' : 'JOB SEEKER ACCESS'}
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              {activeTab === 'employer'
                ? 'Welcome back to your Hiring HQ'
                : 'Welcome back to CareerLift'}
            </h1>
            <p className="text-cyan-100 text-sm leading-relaxed font-normal">
              {activeTab === 'employer'
                ? 'Manage active US job requisitions, review qualified applicants with ATS scores, and send verified offers.'
                : 'Discover verified US tech compensation, connect directly with engineering hiring managers, and track applications with zero recruiter spam.'}
            </p>
          </div>

          {/* Social Proof Badges */}
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>100% Verified Tech Roles & SB 1162 Salary Disclosures</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
              <span>Direct HR & Engineering Manager Contact</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="z-10 text-xs text-cyan-200/80 font-mono">
          © 2026 CareerLift Inc. • Compliant with US Pay Transparency Laws
        </div>
      </div>

      {/* ── Right Form Side (Clean High-Contrast Credentials Form) ── */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7">
          {/* Mobile Back & Logo */}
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

          {/* Role Switcher Tabs (Exact Pagaar India Pattern) */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-200/80 rounded-2xl gap-1 text-xs font-extrabold border border-slate-300/50">
            <button
              type="button"
              onClick={() => setActiveTab('seeker')}
              className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'seeker'
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900 font-bold'
              }`}
            >
              <User size={15} className={activeTab === 'seeker' ? 'text-[#00a7b5]' : 'text-slate-400'} />
              <span>Job Seeker</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('employer')}
              className={`py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === 'employer'
                  ? 'bg-white text-slate-900 shadow-xs font-black'
                  : 'text-slate-600 hover:text-slate-900 font-bold'
              }`}
            >
              <Briefcase size={15} className={activeTab === 'employer' ? 'text-[#00a7b5]' : 'text-slate-400'} />
              <span>Recruiter / Employer</span>
            </button>
          </div>

          {/* Google Fast Track Button (Pagaar India 1-Click UI) */}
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
          <form onSubmit={handleSubmit} className="space-y-4">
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
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={activeTab === 'employer' ? 'recruiter@company.com' : 'you@example.com'}
                  className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#00a7b5] focus:ring-2 focus:ring-[#00a7b5]/20 shadow-2xs"
                />
              </div>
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
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-10 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-[#00a7b5] focus:ring-2 focus:ring-[#00a7b5]/20 shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox (Pagaar India Style) */}
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-600 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-[#00a7b5] accent-[#00a7b5] cursor-pointer"
                />
                <span>Remember me on this device</span>
              </label>

              {activeTab === 'employer' && (
                <Link
                  to="/register?role=employer"
                  className="text-xs font-bold text-emerald-700 hover:underline"
                >
                  Post a Job Free &rarr;
                </Link>
              )}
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
                <Link to="/register?role=employer" className="font-bold text-[#008b97] underline">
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
