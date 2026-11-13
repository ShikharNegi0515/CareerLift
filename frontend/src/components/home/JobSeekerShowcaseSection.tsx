'use client';

import React, { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface CardData {
  number: string;
  title: string;
  description: string;
  isHighlighted?: boolean;
}

const CARDS: CardData[] = [
  {
    number: '1.',
    title: 'Search & Match With AI',
    description: 'AI scans 50k+ verified roles and matches your verified technical stack and salary band — zero keyword spam.',
    isHighlighted: false,
  },
  {
    number: '2.',
    title: 'Apply In 1-Click Fast',
    description: 'Auto-parsed resume directly sent to engineering managers. No recruiter black holes, no ghosting.',
    isHighlighted: true,
  },
  {
    number: '3.',
    title: 'Live Stage Pipeline',
    description: 'Track every phase on a real-time Kanban: Review → Technical Loop → Executive Round → Offer Letter.',
    isHighlighted: false,
  },
  {
    number: '4.',
    title: 'Verified Direct Offer',
    description: '100% salary transparency upfront. Direct contract or full-time offer from vetted tech leaders.',
    isHighlighted: false,
  },
];

// In a 2-column layout, the cards stack centered in the right column and fan slightly
const DESKTOP_CONFIG = {
  x: [-4.5, -1.5, 1.5, 4.5],  // em - subtle elegant fan within the right column
  y: [0.8, 0, 0.8, 1.8],     // vertical offset
  rot: [-3.5, -1.2, 1.2, 3.5], // deg
};

const TABLET_CONFIG = {
  x: [-3, -1, 1, 3],
  y: [0.6, 0, 0.6, 1.4],
  rot: [-2.5, -0.8, 0.8, 2.5],
};

const MOBILE_CONFIG = {
  x: [-0.8, -0.2, 0.2, 0.8],
  y: [0, 0, 0, 0],
  rot: [-1.5, -0.5, 0.5, 1.5],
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

          // Compute font-size of target card to accurately convert em to px (like Squared Media)
          const fontSize = parseFloat(getComputedStyle(targetEl).fontSize) || 16;
          const rect = itemEl.getBoundingClientRect();
          const stickyTop = parseFloat(getComputedStyle(itemEl).top) || 160;

          // Exactly like Squared Media GSAP ScrollTrigger:
          // trigger: itemEl
          // start: "top 75%" (when top of card reaches 75% of viewport)
          // end: "top-=stickyTop top" (when item reaches sticky pin)
          const startDistance = window.innerHeight * 0.75;
          const endDistance = stickyTop;

          // Calculate normalized progress 0 -> 1
          let progress = (startDistance - rect.top) / (startDistance - endDistance);
          progress = Math.max(0, Math.min(1, progress));

          // Easing: power1.in (progress * progress)
          const easeProgress = progress * progress;

          const targetX = cfg.x[idx] * fontSize;
          const targetY = cfg.y[idx] * fontSize;
          const targetRot = cfg.rot[idx];

          const currentX = targetX * easeProgress;
          const currentY = targetY * easeProgress;
          const currentRot = targetRot * easeProgress;

          targetEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${currentRot}deg)`;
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
      className="relative w-full bg-[#f8fafc] text-slate-900 selection:bg-[#00a7b5] selection:text-white border-t border-b border-slate-200/80"
      style={{
        paddingTop: '6dvh',
        paddingBottom: '22dvh',
      }}
    >
      {/* Background dot matrix matching light palette with soft teal tint */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40 -z-10"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 25%, rgba(0, 167, 181, 0.12) 0%, transparent 60%), radial-gradient(#cbd5e1 1.2px, transparent 1.2px)`,
          backgroundSize: '100% 100%, 30px 30px',
        }}
      />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">

        {/* Two-column layout on lg screens: Left Column owns the Sticky Heading, Right Column owns the Stacking Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start relative">

          {/* Left Column: Dedicated Sticky Header (occupies 5 cols, stays pinned in its column) */}
          <div className="lg:col-span-5 sticky top-[6.5rem] lg:top-[7.5rem] z-20 pointer-events-none mb-6 lg:mb-0">
            <div className="pointer-events-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e6f7f8] text-[#008b97] border border-[#b2e9ec] text-xs font-mono font-bold uppercase tracking-[0.18em] mb-4 shadow-2xs">
                Streamlined Hiring // Direct Fast-Track
              </div>
              <h2 className="m-0 font-display text-[clamp(28px,3.2vw,48px)] font-black uppercase leading-[1.04] tracking-[-0.04em] text-slate-900 drop-shadow-xs">
                Submit Once. <br />
                <span className="text-[#008b97]">Interview In 3 Days</span> Guaranteed.
              </h2>
              <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed max-w-md hidden lg:block">
                Skip the third-party recruiter black holes. AI matches your verified stack and salary band directly to hiring engineering managers.
              </p>
            </div>
          </div>

          {/* Right Column: Cards Collection (occupies 7 cols, cards stack and fan cleanly here) */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center w-full">
            <div className="cards-stack__list flex flex-col items-center justify-center w-full gap-[5em] sm:gap-[6em] pb-[10vh]">
              {CARDS.map((card, idx) => {
                const isTeal = card.isHighlighted;

                return (
                  <div
                    key={card.number}
                    ref={(el) => {
                      cardItemRefs.current[idx] = el;
                    }}
                    className="cards-stack__item w-full max-w-[20em] sm:max-w-[22em] sticky"
                    style={{
                      top: 'clamp(9.5rem, 18vh, 12.5rem)',
                      zIndex: idx + 1,
                    }}
                  >
                    {/* The Animated Target Card with 2:3 Aspect Ratio: Cards 1, 3, and 4 in identical pristine light tone */}
                    <div
                      ref={(el) => {
                        cardTargetRefs.current[idx] = el;
                      }}
                      className={`
                        cards-stack-card w-full aspect-[2/3] p-7 sm:p-10 rounded-[2rem] sm:rounded-[2.4rem]
                        flex flex-col justify-between select-none
                        will-change-transform border transition-all duration-200
                        ${isTeal
                          ? 'bg-gradient-to-br from-[#00a7b5] to-[#008b97] border-teal-400/50 shadow-[0_24px_60px_rgba(0,167,181,0.28)] text-white'
                          : 'bg-white border-slate-200/90 shadow-[0_20px_50px_rgba(15,23,42,0.08)] text-slate-900'
                        }
                      `}
                      style={{
                        transformOrigin: '50% 50%',
                      }}
                    >
                      {/* Top: Clean Monochrome Number (Identical sleek black/slate for Cards 1, 3, 4) */}
                      <div className="cards-stack-card__start flex items-start justify-between">
                        <span
                          className={`
                            cards-stack-card__number font-display font-black text-[5em] sm:text-[5.5em] leading-[0.92] tracking-[-0.055em]
                            ${isTeal ? 'text-white' : 'text-slate-900'}
                          `}
                        >
                          {card.number}
                        </span>
                        <div
                          className={`
                            p-2.5 rounded-full border
                            ${isTeal
                              ? 'border-white/30 text-white bg-white/20'
                              : 'border-slate-200 text-slate-500 bg-slate-50'
                            }
                          `}
                        >
                          <Sparkles size={18} />
                        </div>
                      </div>

                      {/* Bottom: Title & Services Description */}
                      <div className="cards-stack-card__end flex flex-col justify-end mt-auto min-h-[7em]">
                        <h3
                          className={`
                            cards-stack-card__h font-display font-black text-[1.9em] sm:text-[2.25em] leading-[0.98] uppercase tracking-[-0.055em] mb-3 text-balance
                            ${isTeal ? 'text-white' : 'text-slate-900'}
                          `}
                        >
                          {card.title}
                        </h3>
                        <div className="cards-stack-card__services">
                          <p
                            className={`
                              cards-stack-card__services-p text-[1.0em] sm:text-[1.0625em] leading-[1.45] tracking-[-0.01em] font-medium
                              ${isTeal ? 'text-white/95' : 'text-slate-600'}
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

        {/* Bottom Clean Light CTA Bar */}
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
