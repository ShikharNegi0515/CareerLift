'use client';

import { Link } from 'react-router-dom';
import {
  Users, Target, Award, Heart, CheckCircle2, ArrowRight,
  ShieldCheck, Sparkles, Globe2, TrendingUp, Zap
} from 'lucide-react';

const stats = [
  { value: '2.5M+', label: 'Verified Candidates', desc: 'Pre-vetted engineers & tech leaders across 50 US states' },
  { value: '120K+', label: 'Partner Companies', desc: 'From seed-stage startups to Fortune 500 tech giants' },
  { value: '94.8%', label: 'Match Accuracy', desc: 'ATS-aligned scoring with verified compensation data' },
  { value: '$165K', label: 'Avg US Tech Salary', desc: '100% pay transparent under SB 1162 regulations' },
];

const values = [
  {
    icon: Target,
    title: 'Absolute Transparency',
    desc: 'Every role displays real salary bands, requirements, and hiring manager contact. No hidden recruiter markups.',
    color: 'text-[#00a7b5]',
    bg: 'bg-[#e6f7f8]',
    border: 'border-[#b2e9ec]',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Opportunities',
    desc: 'Zero recruiter spam or ghost requisitions. Every company profile is legally verified before posting.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  {
    icon: Sparkles,
    title: 'AI with Human Heart',
    desc: 'Smart ATS matching that works for candidates, not just corporate filters. We prioritize human potential over keywords.',
    color: 'text-amber-500',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  {
    icon: Users,
    title: 'Candidate Empowerment',
    desc: 'One-click applications, real-time pipeline status tracking, and free professional resume tools for life.',
    color: 'text-indigo-500',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
  },
];

const team = [
  {
    name: 'Alex Morgan',
    role: 'CEO & Co-Founder',
    image: '/images/mentors/mentor-1.jpg',
    prev: 'Ex-Google · HR Tech Veteran',
    bio: '15 years pioneering talent systems and transparent hiring infrastructure.',
  },
  {
    name: 'Jordan Lee',
    role: 'CTO & Co-Founder',
    image: '/images/mentors/mentor-2.jpg',
    prev: 'Ex-Stripe · Distributed Systems',
    bio: 'Passionate architect behind our sub-millisecond AI matching & ATS engine.',
  },
  {
    name: 'Taylor Kim',
    role: 'Head of Product',
    image: '/images/mentors/mentor-3.jpg',
    prev: 'Ex-Figma · Design Systems',
    bio: 'Champion of human-first candidate experiences and zero-friction recruiter tools.',
  },
  {
    name: 'Casey Rivera',
    role: 'Head of Talent Growth',
    image: '/images/mentors/mentor-4.jpg',
    prev: 'Ex-Airbnb · Scaling Talent',
    bio: 'Connecting engineering leaders with high-growth startup opportunities across the US.',
  },
];

const milestones = [
  {
    year: '2020',
    title: 'The Inception',
    desc: 'CareerLift founded in NYC with a clear mission: abolish opaque recruiter middlemen and pay opacity.',
  },
  {
    year: '2022',
    title: 'SB 1162 Transparency Engine',
    desc: 'First job portal to mandate verified salary transparency across every US tech job posting.',
  },
  {
    year: '2024',
    title: '1,000,000 Career Placements',
    desc: 'Reached 1M successful hires and launched automated ATS resume scoring and live hiring chat.',
  },
  {
    year: '2026',
    title: 'Global Presence & 2.5M Community',
    desc: 'Spanning all 50 US states and international innovation hubs with over 120,000 trusted hiring teams.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* ── Hero Section (MediaNV Signature Dark / Teal Glow) ── */}
      <section className="relative overflow-hidden bg-[#0d161a] text-white pt-24 pb-20 lg:pt-32 lg:pb-28">
        {/* Ambient background glow & textures */}
        <div className="absolute top-0 right-1/4 w-[600px] h-[400px] bg-gradient-to-br from-[#00a7b5]/20 via-[#34e2e4]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-[500px] h-[350px] bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="container max-w-6xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="max-w-3xl">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#34e2e4] border border-white/15 text-xs font-bold uppercase tracking-wider mb-6 backdrop-blur-md">
              <Sparkles size={14} className="text-[#34e2e4]" />
              <span>About CareerLift &bull; Elevated Recruiting</span>
            </div>

            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] mb-6 font-heading">
              Reinventing hiring for the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-[#34e2e4] to-[#00a7b5]">
                transparent era.
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 font-medium leading-relaxed max-w-2xl mb-8">
              We connect ambitious engineers, product leaders, and creators directly with verified hiring teams — eliminating recruiter spam, salary guesswork, and application ghosting.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/jobs"
                className="btn btn-primary btn-lg shadow-lg shadow-teal-500/25 inline-flex items-center gap-2"
              >
                <span>Explore Opportunities</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/post-job"
                className="btn btn-ghost btn-lg inline-flex items-center gap-2"
              >
                <span>Hire Verified Talent</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-white/10">
              {['100% Pay Transparent', 'Zero Ghost Jobs', 'AI-Powered Matching'].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-slate-300"
                >
                  <CheckCircle2 size={12} className="text-[#34e2e4]" />
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── High-Impact Metrics Bar ── */}
      <section className="relative -mt-10 z-20 container max-w-6xl mx-auto px-6 sm:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200/90 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col border-b sm:border-b-0 sm:border-r border-slate-100 last:border-0 pb-6 sm:pb-0 sm:pr-6 last:pr-0">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-[#00a7b5] font-heading mb-1">
                {s.value}
              </span>
              <span className="text-sm font-extrabold text-slate-900 mb-1">{s.label}</span>
              <p className="text-xs text-slate-500 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission Split Story ── */}
      <section className="py-24 sm:py-32">
        <div className="container max-w-6xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider">
                <Globe2 size={13} />
                <span>Our Purpose</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
                Built to replace broken recruiting with true mutual respect.
              </h2>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                For years, candidates have had to navigate an opaque black hole: exaggerated job postings, mysterious salary ranges, ghost recruiters, and tedious 8-page application portals.
              </p>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                CareerLift was built on the simple philosophy that recruiting works best when both sides share the truth. Every posting on our platform discloses verified salary bands, direct hiring team contacts, and live progress notifications so candidates never wonder where their application stands.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  '100% Pay Transparent (SB 1162 Compliant)',
                  'Direct Hiring Manager & HR Access',
                  'Instant ATS-Scored Resume Feedback',
                  'Real-Time Application Status Dashboard',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span className="text-xs font-bold text-slate-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Visual Card Showcase */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 bg-slate-900">
                <img
                  src="/images/employer_showcase.jpg"
                  alt="CareerLift team collaborating"
                  className="w-full h-96 sm:h-[440px] object-cover opacity-90 hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

                {/* Floating pill badge */}
                <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
                  <span className="px-3.5 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold border border-white/30 flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-[#34e2e4]" />
                    Verified US Growth
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#00a7b5] text-white shadow-sm">
                    50 US STATES
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 p-5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 text-white">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#34e2e4] mb-1 font-mono">
                    Candidate Guarantee
                  </p>
                  <p className="text-sm font-semibold text-white/90">
                    "Every candidate on CareerLift has direct access to the team that actually makes the hiring decision."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values Grid ── */}
      <section className="py-24 bg-white border-y border-slate-200/80">
        <div className="container max-w-6xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider mb-3">
              <Award size={13} />
              <span>Core Principles</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              The values that guide every feature we ship
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              We design tools that reward transparency, foster mutual respect, and prioritize real career elevation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl bg-slate-50 border border-slate-200/90 hover:border-[#00a7b5]/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className={`w-12 h-12 rounded-2xl ${v.bg} ${v.border} border flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                    <v.icon size={22} className={v.color} />
                  </div>
                  <h3 className="text-base font-black text-slate-900 mb-2">{v.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Leadership & Team Showcase ── */}
      <section className="py-24 bg-slate-50">
        <div className="container max-w-6xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider mb-3">
              <Users size={13} />
              <span>Leadership Team</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              Built by builders, engineers, and talent leaders
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Meet the minds dedicated to making modern hiring transparent, respectful, and accessible to everyone.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((m, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="relative h-64 overflow-hidden bg-slate-100">
                  <img
                    src={m.image}
                    alt={m.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="text-[11px] font-mono font-bold text-[#34e2e4] uppercase tracking-wider">
                      {m.prev}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="font-extrabold text-base text-slate-900">{m.name}</h3>
                  <p className="text-xs font-bold text-[#00a7b5] mb-2">{m.role}</p>
                  <p className="text-xs text-slate-500 leading-relaxed">{m.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Journey & Milestones Timeline ── */}
      <section className="py-24 bg-white border-t border-slate-200/80">
        <div className="container max-w-5xl mx-auto px-6 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e6f7f8] text-[#008b97] text-xs font-bold uppercase tracking-wider mb-3">
              <Zap size={13} />
              <span>Our Trajectory</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              From zero to 2.5 million careers lifted
            </h2>
            <p className="text-sm text-slate-600">
              A timeline of how we brought transparency and dignity back to tech recruiting.
            </p>
          </div>

          <div className="relative border-l-2 border-slate-200 ml-4 sm:ml-32 space-y-12">
            {milestones.map((m, idx) => (
              <div key={idx} className="relative pl-8 sm:pl-10 group">
                {/* Year tag for larger screens */}
                <span className="hidden sm:block absolute -left-28 top-0 text-sm font-mono font-black text-[#00a7b5]">
                  {m.year}
                </span>

                {/* Dot */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-white border-4 border-[#00a7b5] group-hover:scale-125 transition-transform" />

                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 shadow-2xs group-hover:border-[#00a7b5]/40 transition-colors">
                  <span className="sm:hidden inline-block text-xs font-mono font-black text-[#00a7b5] mb-1">
                    {m.year}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900 mb-1">{m.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Signature MediaNV Gradient Call to Action ── */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="container max-w-5xl mx-auto">
          <div
            className="relative overflow-hidden rounded-3xl px-8 py-14 sm:px-14 sm:py-16 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl"
            style={{ background: 'linear-gradient(135deg, #008b97 0%, #00a7b5 60%, #10b981 100%)' }}
          >
            <div className="absolute -left-16 -bottom-16 w-72 h-72 rounded-full opacity-15 bg-white pointer-events-none" />
            <div className="absolute right-12 -top-10 w-40 h-40 rounded-full opacity-10 bg-white pointer-events-none" />

            <div className="relative z-10 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-md">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Start Your Journey Today
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight mb-3">
                Ready to elevate your career?
              </h2>
              <p className="text-white/85 text-xs sm:text-sm max-w-md leading-relaxed">
                Join 2.5M+ professionals and 120,000+ top employers. Free forever for job seekers, 100% pay transparent.
              </p>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="px-8 py-3.5 rounded-full bg-white text-[#008b97] font-black text-xs sm:text-sm uppercase tracking-wide shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                Create Free Candidate Account
              </Link>
              <Link
                to="/post-job"
                className="text-white/90 text-xs font-bold hover:text-white underline underline-offset-2 transition-colors"
              >
                Or Register as Recruiter / Employer &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
