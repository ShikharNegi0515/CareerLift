import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';
import { UserRole } from '@/types';
import { CheckCircle, ChevronRight, Sparkles, SlidersHorizontal, Users, ShieldCheck, Zap } from 'lucide-react';

interface AnimatedWordProps {
  word: string;
  wordIndex: number;
  totalWords: number;
  progress: number;
  activeColor?: string;
  mutedColor?: string;
}

const AnimatedWord: React.FC<AnimatedWordProps> = ({
  word,
  wordIndex,
  totalWords,
  progress,
  activeColor = '#0f172a',
  mutedColor = '#cbd5e1',
}) => {
  const wordStart = wordIndex / totalWords;
  const wordEnd = (wordIndex + 1) / totalWords;
  const localT = Math.max(0, Math.min(1, (progress - wordStart) / (wordEnd - wordStart)));

  return (
    <span
      className="inline-block transition-colors duration-150 select-none mr-[0.28em] last:mr-0 font-extrabold tracking-tight"
      style={{
        color: localT >= 0.7 ? activeColor : localT > 0.15 ? '#475569' : mutedColor,
        opacity: 0.28 + localT * 0.72,
        transform: `translateY(${(1 - localT) * 1.5}px)`,
        willChange: 'color, opacity, transform',
      }}
    >
      {word}
    </span>
  );
};

export const EmployerShowcaseSection: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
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
    if (!isDesktop) return;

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
  }, [isDesktop]);

  const headlineWords = "Cut hiring cycles in half with Jira-grade candidate pipelines.".split(' ');
  const sublineWords = "Post positions in minutes, drag candidates between stages, download verified resumes, and schedule candidate calls in one unified portal with zero third-party agency friction.".split(' ');

  // On mobile, keep text fully visible and readable immediately
  const effectiveProgress = isDesktop ? scrollProgress : 1;

  // Headline darkens from 0.05 to 0.45
  const headlineProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.05) / 0.40));
  // Subline darkens from 0.38 to 0.78
  const sublineProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.38) / 0.40));
  // Feature badges fade in
  const featuresProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.65) / 0.30));

  return (
    <section
      ref={containerRef}
      className="relative bg-gradient-to-b from-slate-50/50 via-white to-slate-50/50 border-b border-slate-200/80 py-12 lg:py-0"
      style={{ minHeight: isDesktop ? '220vh' : 'auto' }}
    >
      <div className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center overflow-visible lg:overflow-hidden">
        {/* Ambient backlight glow */}
        <div className="absolute top-1/3 left-1/3 w-[700px] h-[360px] bg-gradient-to-r from-teal-500/8 via-[#00a7b5]/6 to-indigo-500/8 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

            {/* Left Column: Visual Jira Kanban Candidate Pipeline Board Preview */}
            <div className="lg:col-span-5 relative order-2 lg:order-1">
              <div
                className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 bg-white transition-all duration-300 ease-out origin-center"
                style={{
                  transform: isDesktop ? `translateY(${(1 - scrollProgress) * 30}px) scale(${0.82 + scrollProgress * 0.22})` : 'none',
                  boxShadow: isDesktop ? `0 ${10 + scrollProgress * 25}px ${20 + scrollProgress * 35}px -${5 + scrollProgress * 10}px rgba(0, 0, 0, ${0.08 + scrollProgress * 0.14})` : undefined,
                }}
              >
                {/* Office Photo with gradient overlay */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-900">
                  <img
                    src="/images/employer_showcase.jpg"
                    alt="Modern tech office with hiring team"
                    className="w-full h-full object-cover transition-transform duration-300 ease-out origin-center"
                    style={{
                      transform: isDesktop ? `scale(${0.88 + scrollProgress * 0.28})` : 'none',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent" />

                  {/* Header chip over image */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/30 flex items-center gap-1.5">
                      <SlidersHorizontal size={13} className="text-teal-300" />
                      Live Recruiter Board
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-teal-500/90 text-white">
                      AUTOPILOT
                    </span>
                  </div>
                </div>

                {/* Floating Kanban Board Card */}
                <div className="p-5 bg-white border-t border-slate-100">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500">
                      <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                      <span className="text-slate-900">HIRING PIPELINE</span>
                      <span>&bull;</span>
                      <span className="text-[#00a7b5]">CANDIDATES</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-400">Jira Board</span>
                  </div>

                  {/* 3 Pipeline Columns */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-xl bg-slate-50/90 border border-slate-200">
                      <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Applied (12)
                      </span>
                      <div className="p-2 rounded-lg bg-white border border-slate-200/80 shadow-2xs">
                        <span className="block font-bold text-[11px] text-slate-900 leading-tight">Alex Chen</span>
                        <span className="block text-[9px] text-slate-400 mt-0.5">Full-Stack</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-amber-50/60 border border-amber-200/80">
                      <span className="block text-[9px] font-bold text-amber-700 uppercase tracking-wider mb-1">
                        Review (4)
                      </span>
                      <div className="p-2 rounded-lg bg-white border border-amber-200 shadow-2xs">
                        <span className="block font-bold text-[11px] text-slate-900 leading-tight">David Kumar</span>
                        <span className="block text-[9px] text-amber-600 font-bold mt-0.5">98% Match</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
                      <span className="block text-[9px] font-bold text-emerald-700 uppercase tracking-wider mb-1">
                        Offer (2)
                      </span>
                      <div className="p-2 rounded-lg bg-white border border-emerald-200 shadow-2xs">
                        <span className="block font-bold text-[11px] text-slate-900 leading-tight">Jessica Tay</span>
                        <span className="block text-[9px] text-emerald-600 font-bold mt-0.5">Accepted</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Backlight glow */}
              <div className="absolute -inset-2 bg-gradient-to-r from-teal-500 to-indigo-500 rounded-3xl opacity-15 blur-2xl -z-10 pointer-events-none" />
            </div>

            {/* Right Column: Mission / Scroll Text Scrub Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-bold uppercase tracking-wider mb-6 w-fit shadow-xs">
                <Sparkles size={14} className="text-[#00a7b5]" />
                <span>For Employers &bull; Jira-Grade Pipelines</span>
              </div>

              {/* Title with Word-by-word darkening scrub */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.18] mb-6 font-heading">
                {headlineWords.map((word, idx) => {
                  const isTealLead = idx < 5; // "Cut hiring cycles in half"
                  return (
                    <AnimatedWord
                      key={`eh-${idx}`}
                      word={word}
                      wordIndex={idx}
                      totalWords={headlineWords.length}
                      progress={headlineProgress}
                      activeColor={isTealLead ? '#00a7b5' : '#0f172a'}
                      mutedColor={isTealLead ? '#99e1e6' : '#cbd5e1'}
                    />
                  );
                })}
              </h2>

              {/* Subtext with second scrub wave */}
              <p className="text-base sm:text-lg leading-relaxed mb-8 max-w-2xl font-medium">
                {sublineWords.map((word, idx) => (
                  <AnimatedWord
                    key={`ep-${idx}`}
                    word={word}
                    wordIndex={idx}
                    totalWords={sublineWords.length}
                    progress={sublineProgress}
                    activeColor="#334155"
                    mutedColor="#cbd5e1"
                  />
                ))}
              </p>

              {/* Feature Points */}
              <div
                className="space-y-3.5 mb-8 transition-all duration-500"
                style={{
                  opacity: 0.35 + featuresProgress * 0.65,
                  transform: `translateY(${(1 - featuresProgress) * 16}px)`,
                }}
              >
                {[
                  {
                    title: 'Interactive Drag-and-Drop Pipeline',
                    desc: 'Manage candidates across custom stages without losing context or historical evaluations.',
                  },
                  {
                    title: 'Built-in Resume Parser & Scorecard',
                    desc: 'Preview parsed candidate skills, experience years, and portfolio links directly inside modal views.',
                  },
                  {
                    title: 'Instant Messaging & Real-Time Sync',
                    desc: 'Schedule screening calls and send status updates automatically as candidates transition stages.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3 p-3.5 rounded-xl bg-white/90 border border-slate-200/80 shadow-2xs hover:border-[#00a7b5]/50 transition-colors">
                    <div className="w-6 h-6 rounded-lg bg-[#e6f7f8] text-[#00a7b5] flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle size={15} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA button */}
              <div className="flex flex-wrap items-center gap-4">
                {isAuthenticated && user?.role === UserRole.JOB_SEEKER ? (
                  <Link to="/jobs" className="btn btn-secondary btn-lg shadow-md group">
                    <span>Browse Opportunities</span>
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : isAuthenticated && user?.role === UserRole.EMPLOYER ? (
                  <Link to="/employer/jobs/new" className="btn btn-secondary btn-lg shadow-md group">
                    <span>Post a Job Today</span>
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <Link to="/register?role=employer" className="btn btn-secondary btn-lg shadow-md group">
                    <span>Hire with CareerLift</span>
                    <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>
                )}

                <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 pl-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00a7b5] animate-ping" />
                  <span>Scroll to review employer pipeline capabilities</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default EmployerShowcaseSection;
