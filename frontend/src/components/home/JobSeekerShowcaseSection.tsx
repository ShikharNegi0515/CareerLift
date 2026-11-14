'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CardData {
  number: string;
  title: string;
  description: string;
  isTeal: boolean;
}

const CARDS: CardData[] = [
  {
    number: '1.',
    title: 'Search & Match With AI',
    description: 'AI scans 50k+ verified roles and matches your verified technical stack and salary band — zero keyword spam.',
    isTeal: false,
  },
  {
    number: '2.',
    title: 'Apply In 1-Click Fast',
    description: 'Auto-parsed resume directly sent to engineering managers. No recruiter black holes, no ghosting.',
    isTeal: true,
  },
  {
    number: '3.',
    title: 'Live Stage Pipeline',
    description: 'Track every phase on a real-time Kanban: Review → Technical Loop → Executive Round → Offer Letter.',
    isTeal: false,
  },
  {
    number: '4.',
    title: 'Verified Direct Offer',
    description: '100% salary transparency upfront. Direct contract or full-time offer from vetted tech leaders.',
    isTeal: false,
  },
];

// Cards fan coordinates placed in the right half so they never overlap the sticky left text
const DESKTOP_CONFIG = {
  x: [-12.0, -4.0, 4.0, 12.0],  // em - wide fan within right staging area
  y: [1.2, 0, 0.4, 2.0],        // em
  rot: [-6, -2, 2, 6],          // deg
};

const TABLET_CONFIG = {
  x: [-7.5, -2.5, 2.5, 7.5],
  y: [1.0, 0, 0.4, 1.6],
  rot: [-4, -1.5, 1.5, 4],
};

const MOBILE_CONFIG = {
  x: [-3, -1, 1, 3],
  y: [0.4, 0, 0.2, 0.8],
  rot: [-2, -0.8, 0.8, 2],
};

export const JobSeekerShowcaseSection: React.FC = () => {
  const containerRef = useRef<HTMLElement>(null);
  const cardItemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardTargetRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        ticking = false;
        const width = window.innerWidth;
        const isDesktop = width >= 1024;
        const isTablet = width >= 768 && width < 1024;
        const cfg = isDesktop ? DESKTOP_CONFIG : isTablet ? TABLET_CONFIG : MOBILE_CONFIG;

        cardItemRefs.current.forEach((itemEl, idx) => {
          const targetEl = cardTargetRefs.current[idx];
          if (!itemEl || !targetEl) return;

          const fontSize = parseFloat(getComputedStyle(targetEl).fontSize) || 16;
          const rect = itemEl.getBoundingClientRect();
          const stickyTop = parseFloat(getComputedStyle(itemEl).top) || 160;

          const startDistance = window.innerHeight * 0.75;
          const endDistance = stickyTop;

          let progress = (startDistance - rect.top) / (startDistance - endDistance);
          progress = Math.max(0, Math.min(1, progress));

          const easeProgress = progress * progress;

          const targetX = cfg.x[idx] * fontSize * easeProgress;
          const targetY = cfg.y[idx] * fontSize * easeProgress;
          const targetRot = cfg.rot[idx] * easeProgress;

          targetEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) rotate(${targetRot}deg)`;
        });
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      id="jobseeker-flow"
      className="relative w-full bg-white text-slate-900 border-t border-b border-slate-200/80"
      style={{
        paddingTop: '6dvh',
        paddingBottom: '26dvh',
      }}
    >
      {/* Background dot matrix matching light palette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 25%, rgba(0, 167, 181, 0.08) 0%, transparent 60%), radial-gradient(#cbd5e1 1.2px, transparent 1.2px)`,
          backgroundSize: '100% 100%, 30px 30px',
        }}
      />

      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">

        {/* ── 2-Column Grid: Left col = sticky pinned text, Right col = wide cards fan ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative">

          {/* Left Column: Sticks in place while cards appear & fan out */}
          <div className="lg:col-span-5 sticky top-[7rem] lg:top-[9rem] z-20 pointer-events-none mb-6 lg:mb-0">
            <div className="pointer-events-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-mono font-bold uppercase tracking-[0.18em] mb-4 shadow-2xs">
                Streamlined Hiring // Direct Fast-Track
              </div>
              <h2 className="m-0 font-display text-[clamp(28px,3.4vw,50px)] font-black uppercase leading-[1.04] tracking-[-0.04em] text-slate-900 drop-shadow-xs">
                Submit Once. <br />
                <span className="text-[#008b97]">Interview In 3 Days</span> Guaranteed.
              </h2>
              <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed max-w-md hidden lg:block">
                Skip the third-party recruiter black holes. AI matches your verified stack and salary band directly to hiring engineering managers.
              </p>
            </div>
          </div>

          {/* Right Column: Cards Staging Area (centered within right column so it never touches left text) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center w-full relative">
            <div className="cards-stack__list flex flex-col items-center justify-center w-full gap-[8em] sm:gap-[10em] pb-[10vh]">
              {CARDS.map((card, idx) => {
                return (
                  <div
                    key={card.number}
                    ref={(el) => {
                      cardItemRefs.current[idx] = el;
                    }}
                    className="cards-stack__item w-full max-w-[20em] sm:max-w-[22em] sticky"
                    style={{
                      top: 'clamp(8rem, 16vh, 11rem)',
                      zIndex: idx + 1,
                    }}
                  >
                    {/* 
                      Target Card:
                      - Cards 1, 3, 4: light grey (#f1f5f9), dark text (#0f172a), slate border (#e2e8f0)
                      - Card 2: CareerLift brand teal (#00a7b5 -> #008b97), crisp white text
                    */}
                    <div
                      ref={(el) => {
                        cardTargetRefs.current[idx] = el;
                      }}
                      className={`
                        w-full aspect-[2/3] p-7 sm:p-10 rounded-[2rem] sm:rounded-[2.4rem]
                        flex flex-col justify-between select-none will-change-transform border transition-colors duration-200
                        ${
                          card.isTeal
                            ? 'bg-gradient-to-br from-[#00a7b5] to-[#008b97] text-white border-[#00a7b5]/40 shadow-[0_24px_60px_rgba(0,167,181,0.35)]'
                            : 'bg-white text-slate-900 border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.08)]'
                        }
                      `}
                      style={{
                        transformOrigin: '50% 50%',
                      }}
                    >
                      {/* Top: Giant Number */}
                      <div className="flex items-start justify-between">
                        <span
                          className={`
                            font-display font-black text-[5em] sm:text-[5.5em] leading-[0.92] tracking-[-0.055em]
                            ${card.isTeal ? 'text-white' : 'text-slate-900'}
                          `}
                        >
                          {card.number}
                        </span>
                        <div
                          className={`
                            p-2.5 rounded-full border
                            ${
                              card.isTeal
                                ? 'border-white/30 text-white bg-white/20'
                                : 'border-slate-200 text-slate-500 bg-slate-50'
                            }
                          `}
                        >
                          <Sparkles size={18} />
                        </div>
                      </div>

                      {/* Bottom: Title & Services Description */}
                      <div className="flex flex-col justify-end mt-auto min-h-[7em]">
                        <h3
                          className={`
                            font-display font-black text-[1.9em] sm:text-[2.25em] leading-[0.98] uppercase tracking-[-0.055em] mb-3 text-balance
                            ${card.isTeal ? 'text-white' : 'text-slate-900'}
                          `}
                        >
                          {card.title}
                        </h3>
                        <div>
                          <p
                            className={`
                              text-[1.0em] sm:text-[1.0625em] leading-[1.45] tracking-[-0.01em] font-medium
                              ${card.isTeal ? 'text-white/90' : 'text-slate-600'}
                            `}
                          >
                            {card.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Bottom CTA Bar */}
        <div className="mt-12 sm:mt-20 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50">
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Ready to fast-track your next engineering role?
            </h4>
            <p className="text-sm text-slate-600 mt-1">
              Join thousands of engineers who skipped the agency recruiter pipeline.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-3 px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider bg-[#00a7b5] text-white hover:bg-[#008b97] transition-all shrink-0 shadow-lg shadow-[#00a7b5]/25 hover:shadow-xl hover:scale-105"
          >
            <span>Explore Active Roles</span>
            <ArrowRight size={18} />
          </Link>
        </div>

      </div>
    </section>
  );
};

export default JobSeekerShowcaseSection;
