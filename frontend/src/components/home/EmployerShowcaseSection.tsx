import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import {
  Sparkles, ArrowRight, ShieldCheck, CheckCircle2,
  Users, Briefcase, PlusCircle, Check, Eye
} from 'lucide-react';

interface CharacterScrubProps {
  text: string;
  progress: number;
  startOffset?: number;
  endOffset?: number;
  activeColor?: string;
  mutedColor?: string;
  className?: string;
}

const CharacterScrubText: React.FC<CharacterScrubProps> = ({
  text,
  progress,
  startOffset = 0,
  endOffset = 1,
  activeColor = '#0f172a',
  mutedColor = '#cbd5e1',
  className = '',
}) => {
  const localProgress = Math.max(0, Math.min(1, (progress - startOffset) / (endOffset - startOffset || 1)));
  const totalChars = text.length;

  return (
    <span className={`inline select-none ${className}`}>
      {text.split('').map((char, i) => {
        const charProgress = i / totalChars;
        const isFilled = localProgress > charProgress;
        const charLocalT = Math.max(0, Math.min(1, (localProgress - charProgress) * totalChars * 0.95));

        return (
          <span
            key={i}
            className="transition-colors duration-75 inline"
            style={{
              color: isFilled ? activeColor : mutedColor,
              opacity: 0.22 + charLocalT * 0.78,
              willChange: 'color, opacity',
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

export const EmployerShowcaseSection: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const postJobPath = !isAuthenticated ? '/register?role=employer' : '/employer/jobs/new';
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkWidth = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    checkWidth();
    window.addEventListener('resize', checkWidth);
    return () => window.removeEventListener('resize', checkWidth);
  }, []);

  useEffect(() => {
    let rafId: number;
    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const total = rect.height - window.innerHeight;
        if (total <= 0) return;
        const p = Math.max(0, Math.min(1, -rect.top / total));
        setScrollProgress(p);
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const p = isDesktop ? scrollProgress : 1;

  // 1. Text scrub phases (parallel run with scroll):
  // Headline scrubs from 0.04 to 0.45
  // Subtitle scrubs from 0.35 to 0.75
  const headlineScrub = Math.max(0, Math.min(1, (p - 0.04) / 0.41));
  const sublineScrub = Math.max(0, Math.min(1, (p - 0.35) / 0.40));

  // 2. The 3 Feature Boxes appear sequentially 1-by-1:
  // Box 1: appears 0.42 -> 0.58
  // Box 2: appears 0.56 -> 0.72
  // Box 3: appears 0.70 -> 0.86
  const box1Progress = isDesktop ? Math.max(0, Math.min(1, (p - 0.42) / 0.16)) : 1;
  const box2Progress = isDesktop ? Math.max(0, Math.min(1, (p - 0.56) / 0.16)) : 1;
  const box3Progress = isDesktop ? Math.max(0, Math.min(1, (p - 0.70) / 0.16)) : 1;

  // 3. Left side Kanban card smoothly enlarges in parallel (0.88 -> 1.04 scale):
  const cardScale = isDesktop ? 0.88 + p * 0.16 : 1;
  const cardTranslateY = isDesktop ? (1 - p) * 32 : 0;

  return (
    <section
      ref={containerRef}
      className="relative bg-gradient-to-b from-slate-50/70 via-white to-slate-50/70 border-b border-slate-200/80"
      style={{ minHeight: isDesktop ? '320vh' : 'auto' }}
    >
      {/* Sticky full-screen stage for desktop, natural container for mobile */}
      <div className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center overflow-visible lg:overflow-hidden py-14 lg:py-0">
        
        {/* Ambient backlight glow */}
        <div className="absolute top-1/3 left-1/3 w-[850px] h-[450px] bg-gradient-to-r from-teal-500/10 via-[#00a7b5]/8 to-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

            {/* 3. Left Column: Product Kanban Mockup enlarging dynamically with scroll */}
            <div className="lg:col-span-6 relative order-2 lg:order-1">
              <div
                className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 bg-white origin-center transition-transform duration-200 ease-out"
                style={{
                  transform: `translateY(${cardTranslateY}px) scale(${cardScale})`,
                  boxShadow: isDesktop
                    ? `0 ${12 + p * 24}px ${24 + p * 36}px -${6 + p * 8}px rgba(0, 167, 181, ${0.1 + p * 0.15})`
                    : undefined,
                  willChange: 'transform, box-shadow',
                }}
              >
                {/* Window Header */}
                <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono font-medium text-slate-400">careerlift.com/employer/pipeline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                    <span className="text-[11px] font-mono text-teal-300 font-bold">ATS AUTOPILOT</span>
                  </div>
                </div>

                {/* Kanban Interactive Dashboard Preview */}
                <div className="p-5 sm:p-6 bg-slate-50/60">
                  {/* Active Job Selector header */}
                  <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                        <Briefcase size={20} className="text-[#00a7b5]" />
                      </div>
                      <div>
                        <h5 className="font-extrabold text-sm text-slate-900">Senior Distributed Systems Engineer</h5>
                        <p className="text-xs text-slate-500">28 Active Applicants &bull; Greenhouse Synced</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active &bull; Receiving
                    </span>
                  </div>

                  {/* 3 Kanban Columns */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    
                    {/* Column 1: Sourced / New */}
                    <div className="p-3 rounded-2xl bg-slate-100/90 border border-slate-200">
                      <div className="flex items-center justify-between mb-2.5 px-1">
                        <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Applied</span>
                        <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 font-mono text-[10px] font-bold flex items-center justify-center">12</span>
                      </div>
                      <div className="space-y-2">
                        <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-900">Marcus Vance</span>
                            <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">99%</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">Staff Engineer at Datadog</p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                            <span>Austin, TX</span>
                            <span className="text-[#00a7b5] font-semibold flex items-center gap-0.5"><Eye size={10} /> View</span>
                          </div>
                        </div>
                        <div className="hidden sm:block p-3 rounded-xl bg-white border border-slate-200 shadow-2xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-900">Elena Rostova</span>
                            <span className="text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">96%</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">Senior Go Engineer</p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                            <span>San Francisco</span>
                            <span className="text-[#00a7b5] font-semibold flex items-center gap-0.5"><Eye size={10} /> View</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 2: Technical Interview */}
                    <div className="p-3 rounded-2xl bg-teal-50/70 border border-teal-200/70">
                      <div className="flex items-center justify-between mb-2.5 px-1">
                        <span className="text-xs font-extrabold text-teal-900 uppercase tracking-wider">Interview</span>
                        <span className="w-5 h-5 rounded-full bg-teal-200 text-teal-800 font-mono text-[10px] font-bold flex items-center justify-center">4</span>
                      </div>
                      <div className="space-y-2">
                        <div className="p-3 rounded-xl bg-white border border-teal-300 shadow-xs ring-1 ring-teal-400/30">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-slate-900">David Zhang</span>
                            <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded">Thu 3PM</span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate">Ex-AWS Kubernetes Lead</p>
                          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400">
                            <span className="text-emerald-600 font-bold">Feedback: Strong Yes</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Column 3: Offer Extended */}
                    <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                      <div className="flex items-center justify-between mb-2.5 px-1">
                        <span className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider">Offer</span>
                        <span className="w-5 h-5 rounded-full bg-emerald-200 text-emerald-800 font-mono text-[10px] font-bold flex items-center justify-center">2</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-emerald-300 shadow-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-slate-900">Sarah Jenkins</span>
                          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">$205k</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">Staff Infra Engineer</p>
                        <div className="mt-2 flex items-center justify-between text-[10px] text-emerald-600 font-bold">
                          <span>Offer Sent &bull; Awaiting</span>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Automation Banner */}
                  <div className="mt-3.5 p-3 rounded-xl bg-white border border-slate-200/90 text-xs flex items-center justify-between">
                    <span className="text-slate-600 font-medium">Auto-sync with Greenhouse, Lever, and Ashby ATS</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <Check size={13} strokeWidth={3} /> Connected
                    </span>
                  </div>
                </div>
              </div>

              {/* Decorative backlight glow that pulses with scroll */}
              <div
                className="absolute -inset-3 bg-gradient-to-r from-teal-500/25 to-indigo-500/25 rounded-3xl blur-2xl -z-10 pointer-events-none transition-opacity duration-300"
                style={{ opacity: 0.3 + p * 0.4 }}
              />
            </div>

            {/* Right Column: Copy & 1-by-1 appearing boxes */}
            <div className="lg:col-span-6 flex flex-col justify-center order-1 lg:order-2">
              
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white border border-slate-800 text-xs font-bold uppercase tracking-wider mb-5 w-fit shadow-xs">
                <Users size={14} className="text-[#00a7b5]" />
                <span>For Employers &bull; Fast-Track Hiring</span>
              </div>

              {/* 1. Character-by-character scrub headline */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.18] mb-5 font-heading">
                <CharacterScrubText
                  text="Cut hiring cycles in half with "
                  progress={headlineScrub}
                  startOffset={0.0}
                  endOffset={0.40}
                  activeColor="#0f172a"
                  mutedColor="#cbd5e1"
                />
                <CharacterScrubText
                  text="Jira-grade candidate pipelines."
                  progress={headlineScrub}
                  startOffset={0.35}
                  endOffset={1.0}
                  activeColor="#00a7b5"
                  mutedColor="#a5e8ed"
                />
              </h2>

              {/* Subtitle with second scrub wave */}
              <p className="text-base sm:text-lg leading-relaxed mb-8 max-w-xl font-normal">
                <CharacterScrubText
                  text="Post positions in minutes, drag candidates between stages, download verified resumes, and schedule candidate loops in one unified portal with zero third-party agency friction."
                  progress={sublineScrub}
                  startOffset={0.0}
                  endOffset={1.0}
                  activeColor="#334155"
                  mutedColor="#cbd5e1"
                />
              </p>

              {/* 2. The 3 Boxes appearing 1 by 1 on scroll */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
                {[
                  {
                    icon: Briefcase,
                    title: 'Post in 2 Minutes',
                    desc: 'Structured pay brackets & auto-tags.',
                    color: 'text-[#00a7b5]',
                    bg: 'bg-[#e6f7f8] border-[#b2e9ec]/60',
                    progress: box1Progress,
                  },
                  {
                    icon: Users,
                    title: 'Direct Access',
                    desc: 'Reach candidates without recruiters.',
                    color: 'text-indigo-600',
                    bg: 'bg-indigo-50 border-indigo-200/50',
                    progress: box2Progress,
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Verified Profiles',
                    desc: 'Vetted background & github projects.',
                    color: 'text-emerald-600',
                    bg: 'bg-emerald-50 border-emerald-200/50',
                    progress: box3Progress,
                  },
                ].map((item, idx) => (
                  <div
                    key={item.title}
                    className={`p-4 rounded-2xl bg-white border ${item.bg} shadow-xs transition-all duration-300 group`}
                    style={{
                      opacity: item.progress,
                      transform: `translateY(${(1 - item.progress) * 28}px) scale(${0.88 + item.progress * 0.12})`,
                      willChange: 'opacity, transform',
                    }}
                  >
                    <div className={`w-9 h-9 rounded-xl ${item.bg} ${item.color} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <item.icon size={18} />
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-bold text-sm text-slate-900">{item.title}</h4>
                      <span className="text-[10px] font-mono font-bold text-slate-400">0{idx + 1}</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Actions & Scroll Indicator */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={postJobPath}
                  className="btn btn-primary btn-lg shadow-lg shadow-teal-500/25 inline-flex items-center gap-2 group text-sm font-bold"
                >
                  <PlusCircle size={18} />
                  <span>Post a Job Free</span>
                </Link>
                {isDesktop && (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400 pl-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00a7b5] animate-ping" />
                    <span>Scroll to reveal feature boxes &amp; pipeline</span>
                  </div>
                )}
              </div>

            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default EmployerShowcaseSection;
