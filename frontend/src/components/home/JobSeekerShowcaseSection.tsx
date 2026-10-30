import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Zap, CheckCircle, Users, ArrowRight, Sparkles, Send,
  Calendar, Clock, DollarSign, Building2, MapPin, Check,
  TrendingUp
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

export const JobSeekerShowcaseSection: React.FC = () => {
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

  // On desktop we scrub through progress; on mobile we display fully filled text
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

  // 3. Right side UI card smoothly enlarges in parallel (0.86 -> 1.05 scale with soft floating 3D perspective):
  const cardScale = isDesktop ? 0.88 + p * 0.16 : 1;
  const cardTranslateY = isDesktop ? (1 - p) * 32 : 0;

  return (
    <section
      ref={containerRef}
      className="relative bg-gradient-to-b from-white via-slate-50/70 to-white border-b border-slate-200/80"
      style={{ minHeight: isDesktop ? '320vh' : 'auto' }}
    >
      {/* Sticky full-screen stage for desktop, natural container for mobile */}
      <div className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center overflow-visible lg:overflow-hidden py-14 lg:py-0">
        
        {/* Ambient backlight glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-gradient-to-r from-teal-500/10 via-[#00a7b5]/8 to-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

            {/* Left Column: Mission copy & 1-by-1 appearing boxes */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              
              {/* Pill Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-bold uppercase tracking-wider mb-5 w-fit shadow-xs">
                <Sparkles size={14} className="text-[#00a7b5]" />
                <span>For Job Seekers &bull; Stage Transparency</span>
              </div>

              {/* 1. Character-by-character scrub headline (darkens on scroll like SS2 Mission) */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.18] mb-5 font-heading">
                <CharacterScrubText
                  text="Apply in seconds. "
                  progress={headlineScrub}
                  startOffset={0.0}
                  endOffset={0.35}
                  activeColor="#00a7b5"
                  mutedColor="#a5e8ed"
                />
                <CharacterScrubText
                  text="Track every stage with zero ghosting."
                  progress={headlineScrub}
                  startOffset={0.30}
                  endOffset={1.0}
                  activeColor="#0f172a"
                  mutedColor="#cbd5e1"
                />
              </h2>

              {/* Subtitle with second scrub wave */}
              <p className="text-base sm:text-lg leading-relaxed mb-8 max-w-xl font-normal">
                <CharacterScrubText
                  text="Skip the recruiter black hole. CareerLift gives you direct access to hiring managers, real-time application timeline tracking, verified pay brackets, and automated interview scheduling."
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
                    icon: Zap,
                    title: '1-Click Fast Apply',
                    desc: 'Auto-parse resume & match instant skills.',
                    color: 'text-amber-500',
                    bg: 'bg-amber-50 border-amber-200/50',
                    progress: box1Progress,
                  },
                  {
                    icon: CheckCircle,
                    title: 'Stage Tracker',
                    desc: 'See live status: Review, Loop, or Offer.',
                    color: 'text-[#00a7b5]',
                    bg: 'bg-[#e6f7f8] border-[#b2e9ec]/60',
                    progress: box2Progress,
                  },
                  {
                    icon: Users,
                    title: 'Direct Hiring Chat',
                    desc: 'Message engineering leads directly.',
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
                  to="/jobs"
                  className="btn btn-primary btn-lg shadow-lg shadow-teal-500/25 inline-flex items-center gap-2 group text-sm font-bold"
                >
                  <span>Explore Active Tech Roles</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>
                {isDesktop && (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-400 pl-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#00a7b5] animate-ping" />
                    <span>Scroll to reveal feature boxes &amp; pipeline</span>
                  </div>
                )}
              </div>

            </div>

            {/* 3. Right Column: Product UI Mockup enlarging dynamically with scroll */}
            <div className="lg:col-span-6 relative">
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
                {/* Window Bar */}
                <div className="px-5 py-3.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 text-xs font-mono font-medium text-slate-400">careerlift.com/dashboard/applications</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-mono text-emerald-300 font-bold">LIVE PIPELINE</span>
                  </div>
                </div>

                {/* Main Ticket Console Body */}
                <div className="p-5 sm:p-6 bg-slate-50/50">
                  
                  {/* Selected Active Application */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm mb-4">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-[#00a7b5] to-[#008b97] flex items-center justify-center text-white font-black text-lg shadow-sm">
                          <Building2 size={22} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">Staff Frontend Engineer</h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Verified Opening
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                            <span className="font-semibold text-slate-700">Datadog</span>
                            <span>&bull;</span>
                            <span className="flex items-center gap-1"><MapPin size={12} /> San Francisco, CA (Remote)</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-mono font-black text-[#00a7b5]">$185k - $215k</div>
                        <span className="text-[10px] text-slate-400 font-medium">Base + Equity</span>
                      </div>
                    </div>

                    {/* Jira-style Kanban Stepper */}
                    <div className="mt-4 pt-4 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-bold text-slate-700">Application Pipeline Status</span>
                        <span className="font-mono text-xs font-bold text-[#00a7b5] bg-[#e6f7f8] px-2.5 py-0.5 rounded-full">
                          Stage 3: Technical Screen
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
                        <div className="py-2 px-1 rounded-xl bg-emerald-500 text-white flex items-center justify-center gap-1 shadow-xs">
                          <Check size={13} strokeWidth={3} />
                          <span>Applied</span>
                        </div>
                        <div className="py-2 px-1 rounded-xl bg-emerald-500 text-white flex items-center justify-center gap-1 shadow-xs">
                          <Check size={13} strokeWidth={3} />
                          <span>Review</span>
                        </div>
                        <div className="py-2 px-1 rounded-xl bg-[#00a7b5] text-white flex items-center justify-center gap-1 ring-2 ring-[#00a7b5]/40 shadow-sm animate-pulse">
                          <Clock size={13} />
                          <span>Interview</span>
                        </div>
                        <div className="py-2 px-1 rounded-xl bg-slate-200/80 text-slate-400">
                          <span>Offer</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sub-cards Grid: Upcoming Event & Direct Chat Feed */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Next Interview Box */}
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-2">
                        <Calendar size={15} className="text-[#00a7b5]" />
                        <span>Next Interview Loop</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-teal-50/60 border border-teal-100/80 mb-2">
                        <p className="font-extrabold text-xs text-slate-900">System Architecture Round</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">Thursday, Nov 5 &bull; 2:00 PM EST (Google Meet)</p>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 font-medium">Alex R. (VP Eng)</span>
                        <span className="text-[#00a7b5] font-bold">Prep Doc &rarr;</span>
                      </div>
                    </div>

                    {/* AI Match & Score Box */}
                    <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                          <TrendingUp size={15} className="text-emerald-500" />
                          <span>Resume Match</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-black bg-emerald-100 text-emerald-800">
                          98% Match
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mb-2.5">
                        {['React 19', 'TypeScript', 'GraphQL', 'AWS'].map((tag) => (
                          <span key={tag} className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 text-slate-500">
                        <span>ATS Sync: Active</span>
                        <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                          <Check size={12} /> Top 2% Match
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Direct Message Ribbon */}
                  <div className="mt-3.5 p-3 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 text-white flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-[#00a7b5] flex items-center justify-center font-bold text-[11px]">
                        HM
                      </div>
                      <div>
                        <p className="font-bold text-slate-100">Hiring Manager message waiting</p>
                        <p className="text-[10px] text-slate-400">"Looking forward to talking about your distributed system work!"</p>
                      </div>
                    </div>
                    <button className="px-3 py-1.5 rounded-lg bg-[#00a7b5] hover:bg-[#008b97] font-bold text-[11px] transition-colors shrink-0">
                      Reply Now
                    </button>
                  </div>

                </div>
              </div>

              {/* Decorative backlight glow that pulses with scroll */}
              <div
                className="absolute -inset-3 bg-gradient-to-r from-teal-500/25 to-cyan-500/25 rounded-3xl blur-2xl -z-10 pointer-events-none transition-opacity duration-300"
                style={{ opacity: 0.3 + p * 0.4 }}
              />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default JobSeekerShowcaseSection;
