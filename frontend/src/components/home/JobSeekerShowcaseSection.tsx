import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, CheckCircle, Users, ArrowRight, ShieldCheck, Sparkles, Send } from 'lucide-react';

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
  // Each word has an activation point across the scroll span [0, 1]
  const wordStart = wordIndex / totalWords;
  const wordEnd = (wordIndex + 1) / totalWords;

  // Local word fill progress [0..1]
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
    if (!isDesktop) return;

    let rafId: number;

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const totalScrollable = rect.height - window.innerHeight;

        if (totalScrollable <= 0) return;

        // Progress 0 when top touches top of viewport, 1 when bottom exits viewport
        const currentProgress = Math.max(0, Math.min(1, -rect.top / totalScrollable));
        setScrollProgress(currentProgress);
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

  // Split phrases into words for the character-by-character / word-by-word dark reveal
  const headlineWords = "Apply in seconds. Track every stage with total transparency.".split(' ');
  const sublineWords = "Say goodbye to ghosting. CareerLift offers direct access to hiring managers, real-time application status updates, and automated interview scheduling with zero middlemen.".split(' ');

  // On mobile, keep text fully visible and readable immediately
  const effectiveProgress = isDesktop ? scrollProgress : 1;

  // Step 1: headline darkens over progress 0.05 -> 0.45
  const headlineProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.06) / 0.38));

  // Step 2: paragraph darkens over progress 0.38 -> 0.78
  const sublineProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.38) / 0.40));

  // Step 3: features cards glow up / fade in
  const featuresProgress = Math.max(0, Math.min(1, (effectiveProgress - 0.65) / 0.30));

  return (
    <section
      ref={containerRef}
      className="relative bg-gradient-to-b from-white via-slate-50/60 to-white border-b border-slate-200/80 py-12 lg:py-0"
      style={{ minHeight: isDesktop ? '320vh' : 'auto' }}
    >
      {/* Sticky viewport content pinned on desktop (lg:), natural flow on mobile */}
      <div className="lg:sticky lg:top-0 lg:h-screen w-full flex items-center overflow-visible lg:overflow-hidden">
        {/* Subtle background ambient mesh */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-gradient-to-r from-teal-500/8 via-[#00a7b5]/6 to-cyan-500/8 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">

            {/* Left Column: Mission / SS2 Showcase Copy with Word Scrub Reveal */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-bold uppercase tracking-wider mb-6 w-fit shadow-xs">
                <Sparkles size={14} className="text-[#00a7b5]" />
                <span>For Job Seekers &bull; Stage Transparency</span>
              </div>

              {/* Title with Word-by-word darkening scrub */}
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-black tracking-tight leading-[1.18] mb-6 font-heading">
                {headlineWords.map((word, idx) => {
                  const isTealLead = idx < 3; // "Apply in seconds."
                  return (
                    <AnimatedWord
                      key={`h-${idx}`}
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
                    key={`p-${idx}`}
                    word={word}
                    wordIndex={idx}
                    totalWords={sublineWords.length}
                    progress={sublineProgress}
                    activeColor="#334155"
                    mutedColor="#cbd5e1"
                  />
                ))}
              </p>

              {/* Feature Points - responsive & interactive with stagger effect */}
              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8 transition-all duration-500"
                style={{
                  opacity: 0.35 + featuresProgress * 0.65,
                  transform: `translateY(${(1 - featuresProgress) * 16}px)`,
                }}
              >
                {[
                  {
                    icon: Zap,
                    title: 'One-Click Apply',
                    desc: 'Instant resume parse & 1-click apply.',
                    color: 'text-amber-500',
                    bg: 'bg-amber-50',
                  },
                  {
                    icon: CheckCircle,
                    title: 'Jira-Style Pipeline',
                    desc: 'Track live status at each step.',
                    color: 'text-[#00a7b5]',
                    bg: 'bg-[#e6f7f8]',
                  },
                  {
                    icon: Users,
                    title: 'Direct Hiring Chat',
                    desc: 'Message recruiters directly.',
                    color: 'text-emerald-500',
                    bg: 'bg-emerald-50',
                  },
                ].map((item, i) => (
                  <div
                    key={item.title}
                    className="p-3.5 rounded-2xl bg-white/90 backdrop-blur-sm border border-slate-200/90 shadow-xs hover:border-[#00a7b5]/50 transition-all group"
                  >
                    <div className={`w-8 h-8 rounded-lg ${item.bg} ${item.color} flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform`}>
                      <item.icon size={16} />
                    </div>
                    <h4 className="font-bold text-xs text-slate-900 mb-1">{item.title}</h4>
                    <p className="text-[11px] text-slate-500 leading-snug">{item.desc}</p>
                  </div>
                ))}
              </div>

              {/* Actions & Scroll Hint */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to="/jobs"
                  className="btn btn-primary btn-lg shadow-lg shadow-teal-500/25 inline-flex items-center gap-2 group"
                >
                  <span>Explore Active Openings</span>
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-400 pl-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00a7b5] animate-ping" />
                  <span>Scroll to reveal full mission details</span>
                </div>
              </div>
            </div>

            {/* Right Column: Visual Jira SaaS Pipeline Card Preview */}
            <div className="lg:col-span-5 relative">
              <div
                className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/90 bg-white transition-all duration-300 ease-out origin-center"
                style={{
                  transform: isDesktop ? `translateY(${(1 - scrollProgress) * 30}px) scale(${0.82 + scrollProgress * 0.22})` : 'none',
                  boxShadow: isDesktop ? `0 ${10 + scrollProgress * 25}px ${20 + scrollProgress * 35}px -${5 + scrollProgress * 10}px rgba(0, 0, 0, ${0.08 + scrollProgress * 0.14})` : undefined,
                }}
              >
                {/* Photo showcase banner */}
                <div className="relative h-64 sm:h-72 w-full overflow-hidden bg-slate-900">
                  <img
                    src="/images/candidate_showcase.jpg"
                    alt="Candidate accelerating career with CareerLift"
                    className="w-full h-full object-cover transition-transform duration-300 ease-out origin-center"
                    style={{
                      transform: isDesktop ? `scale(${0.88 + scrollProgress * 0.28})` : 'none',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />

                  {/* Header chip over image */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/30 flex items-center gap-1.5">
                      <ShieldCheck size={13} className="text-teal-300" />
                      Verified Candidate
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/90 text-white">
                      LIVE MATCH
                    </span>
                  </div>
                </div>

                {/* Interactive Jira SaaS Ticket Card */}
                <div className="p-5 bg-white border-t border-slate-100">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500">
                      <span className="text-[#00a7b5]">APP-STAGE</span>
                      <span>/</span>
                      <span className="text-slate-900">APPLICATION #8492</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec]">
                      Interview Scheduled
                    </span>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h5 className="font-extrabold text-sm text-slate-900 tracking-tight">Staff Frontend Engineer</h5>
                      <p className="text-xs text-slate-500 mt-0.5">Stripe &bull; San Francisco (Remote)</p>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-sm font-bold text-[#00a7b5] block">$165k - $195k</span>
                      <span className="text-[10px] text-slate-400 font-medium">Full-time</span>
                    </div>
                  </div>

                  {/* Pipeline Stepper with active progress indicator */}
                  <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] font-bold mb-3">
                    <div className="py-1.5 rounded-lg bg-[#00a7b5] text-white shadow-xs">Applied</div>
                    <div className="py-1.5 rounded-lg bg-[#00a7b5] text-white shadow-xs">Review</div>
                    <div className="py-1.5 rounded-lg bg-[#00a7b5] text-white ring-2 ring-[#00a7b5]/30 shadow-xs animate-pulse">Interview</div>
                    <div className="py-1.5 rounded-lg bg-slate-100 text-slate-400">Offer</div>
                  </div>

                  {/* Micro interaction bar */}
                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Send size={11} className="text-[#00a7b5]" /> Next: Technical Screen (Thu, 2:00 PM)
                    </span>
                    <span className="font-mono text-[11px] text-emerald-600 font-bold">98% Match</span>
                  </div>
                </div>
              </div>

              {/* Decorative backlight glow */}
              <div className="absolute -inset-2 bg-gradient-to-r from-teal-500 to-cyan-500 rounded-3xl opacity-15 blur-2xl -z-10 pointer-events-none" />
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default JobSeekerShowcaseSection;
